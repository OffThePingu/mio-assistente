import os
import sys
import json
import base64
import hmac
import hashlib
import time
import struct
from flask import Flask, request, jsonify, send_from_directory, make_response
from google import genai
from google.genai import types
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build as build_google_service

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(BASE_DIR)
API_KEY_FILE = os.path.join(BASE_DIR, 'api_key.txt')

TOKEN_PATH = os.path.join(BASE_DIR, 'token.json')
if not os.path.exists(TOKEN_PATH):
    TOKEN_PATH = os.path.join(PARENT_DIR, 'Email', 'token.json')

VIA_WEB_DIR = os.path.join(PARENT_DIR, 'VIA-WEB')
if not os.path.exists(VIA_WEB_DIR):
    VIA_WEB_DIR = os.path.join(BASE_DIR, 'VIA-WEB')
if not os.path.exists(VIA_WEB_DIR):
    os.makedirs(VIA_WEB_DIR, exist_ok=True)

# Configurazione Sicurezza 2FA (PIN + TOTP Authenticator)
AUTH_PIN = os.environ.get('AUTH_PIN', '7207').strip()
TOTP_SECRET = os.environ.get('TOTP_SECRET', 'YREQL6LKVDTJ5QCBACSS6CEC7WGGNTEU').strip()

PORT = int(os.environ.get('PORT', 5500))

app = Flask(__name__)

# Modelli Gemini 3.x veloci e supportati
MODELS_TO_TRY = [
    'gemini-3.6-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-flash-latest'
]

# Cache in memoria per email e file (evita blocchi di rete su ogni messaggio di chat)
_CACHE_GMAIL = {'timestamp': 0, 'data': []}
_CACHE_FILES = {'timestamp': 0, 'data': []}

def verify_totp_code(secret, code, window=1):
    """Verifica crittografica standard RFC 6238 per Google/Microsoft Authenticator"""
    try:
        clean_secret = secret.replace(' ', '').upper()
        padding = '=' * ((8 - len(clean_secret) % 8) % 8)
        key = base64.b32decode(clean_secret + padding)
        current_time = int(time.time() // 30)
        
        for offset in range(-window, window + 1):
            t = struct.pack('>Q', current_time + offset)
            h = hmac.new(key, t, hashlib.sha1).digest()
            o = h[19] & 15
            expected_code = ((struct.unpack('>I', h[o:o+4])[0] & 0x7fffffff) % 1000000)
            if f"{expected_code:06d}" == str(code).strip():
                return True
        return False
    except Exception as e:
        print("Errore verifica TOTP:", e)
        return False

def leggi_chiave():
    if os.environ.get('GEMINI_API_KEY'):
        return os.environ.get('GEMINI_API_KEY').strip()
    if os.path.exists(API_KEY_FILE):
        with open(API_KEY_FILE, 'r', encoding='utf-8') as f:
            return f.read().strip()
    return ''

def get_gmail_service():
    creds = None
    
    b64_token = os.environ.get('GMAIL_TOKEN_B64')
    if b64_token:
        try:
            decoded = base64.b64decode(b64_token).decode('utf-8')
            token_info = json.loads(decoded)
            creds = Credentials.from_authorized_user_info(token_info, ['https://www.googleapis.com/auth/gmail.readonly'])
        except Exception as e:
            print("Errore parsing GMAIL_TOKEN_B64:", e)

    if not creds:
        env_token = os.environ.get('GMAIL_TOKEN_JSON')
        if env_token:
            try:
                token_info = json.loads(env_token)
                creds = Credentials.from_authorized_user_info(token_info, ['https://www.googleapis.com/auth/gmail.readonly'])
            except Exception as e:
                print("Errore parsing GMAIL_TOKEN_JSON:", e)
            
    if not creds and os.path.exists(TOKEN_PATH):
        try:
            creds = Credentials.from_authorized_user_file(TOKEN_PATH, ['https://www.googleapis.com/auth/gmail.readonly'])
        except Exception as e:
            print("Errore caricamento token.json locale:", e)

    if creds:
        try:
            if creds.expired and creds.refresh_token:
                creds.refresh(Request())
            return build_google_service('gmail', 'v1', credentials=creds)
        except Exception as e:
            print("Errore refresh credenziali Gmail:", e)

    return None

def ottieni_email_live(max_results=6, use_cache=True):
    now = time.time()
    if use_cache and _CACHE_GMAIL['data'] and (now - _CACHE_GMAIL['timestamp'] < 120):
        return _CACHE_GMAIL['data']
        
    service = get_gmail_service()
    if not service:
        return _CACHE_GMAIL['data'] if _CACHE_GMAIL['data'] else []
        
    try:
        results = service.users().messages().list(userId='me', maxResults=max_results).execute()
        messages = results.get('messages', [])
        email_list = []
        for msg in messages:
            detail = service.users().messages().get(userId='me', id=msg['id'], format='full').execute()
            headers = detail.get('payload', {}).get('headers', [])
            
            subject = '(Nessun Oggetto)'
            sender = '(Mittente sconosciuto)'
            date = ''
            for h in headers:
                name = h.get('name', '').lower()
                if name == 'subject': subject = h.get('value', subject)
                elif name == 'from': sender = h.get('value', sender)
                elif name == 'date': date = h.get('value', date)
                
            email_list.append({
                'id': msg['id'],
                'sender': sender,
                'subject': subject,
                'date': date,
                'snippet': detail.get('snippet', '')
            })
            
        _CACHE_GMAIL['data'] = email_list
        _CACHE_GMAIL['timestamp'] = now
        return email_list
    except Exception as e:
        print("Errore lettura Gmail:", e)
        return _CACHE_GMAIL['data'] if _CACHE_GMAIL['data'] else []

def ottieni_corpo_email(msg_id):
    service = get_gmail_service()
    if not service:
        return "Servizio Gmail non configurato o token in attesa nel cloud."
    try:
        detail = service.users().messages().get(userId='me', id=msg_id, format='full').execute()
        payload = detail.get('payload', {})
        
        def extract_text(part):
            text = ""
            if part.get('mimeType') == 'text/plain' and 'data' in part.get('body', {}):
                text += base64.urlsafe_b64decode(part['body']['data']).decode('utf-8', errors='ignore')
            elif 'parts' in part:
                for p in part['parts']:
                    text += extract_text(p)
            return text
        
        body = extract_text(payload)
        return body.strip() if body else detail.get('snippet', '')
    except Exception as e:
        return f"Errore: {e}"

def elenca_file_via_web():
    files_list = []
    if os.path.exists(VIA_WEB_DIR):
        for f in os.listdir(VIA_WEB_DIR):
            full_path = os.path.join(VIA_WEB_DIR, f)
            if os.path.isfile(full_path):
                size_bytes = os.path.getsize(full_path)
                if size_bytes < 1024 * 1024:
                    size_str = f"{round(size_bytes / 1024, 1)} KB"
                else:
                    size_str = f"{round(size_bytes / (1024 * 1024), 2)} MB"
                files_list.append({
                    'name': f,
                    'size': size_str,
                    'download_url': f'/api/download/{f}'
                })
    return files_list

def carica_contesto_completo():
    contesto = (
        "Sei Mio Assistente AI, il tutor e assistente personale ufficiale di Alberto Snidero "
        "(studente delle superiori in AFM - Amministrazione, Finanza e Marketing) con l'obiettivo di "
        "lavorare nel settore bancario, superare l'esame OCF e ottenere la certificazione EFPA EIP/EFA.\n"
        "Rispondi sempre in modo chiaro, utile, professionale e incoraggiante in lingua italiana.\n\n"
    )
    emails = ottieni_email_live(max_results=5, use_cache=True)
    if emails:
        contesto += "--- EMAIL REALI IN TEMPO REALE DALLA CASELLA GMAIL DI ALBERTO ---\n"
        contesto += "Quando l'utente ti chiede delle sue email o cosa dicono, rispondi usando ESATTAMENTE queste email reali:\n"
        for idx, em in enumerate(emails, 1):
            contesto += f"{idx}. Mittente: {em['sender']}\n   Oggetto: {em['subject']}\n   Data: {em['date']}\n   Anteprima: {em['snippet']}\n\n"

    files = elenca_file_via_web()
    if files:
        contesto += "--- FILE DISPONIBILI NELLA CARTELLA VIA-WEB ---\n"
        for fl in files:
            contesto += f"• File scaricabile: {fl['name']} ({fl['size']})\n"
        contesto += "\n"

    return contesto

# --- GESTORI DI ERRORE GLOBALI FLASK (GARANTISCONO SEMPRE RISPOSTE JSON) ---

@app.errorhandler(404)
def handle_404(e):
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Endpoint API non trovato (404)'}), 404
    return send_from_directory(BASE_DIR, 'index.html')

@app.errorhandler(500)
def handle_500(e):
    return jsonify({'error': f'Errore interno del server (500): {str(e)}'}), 500

@app.errorhandler(Exception)
def handle_general_exception(e):
    return jsonify({'error': f'Errore del server: {str(e)}'}), 500

# --- ROTTE AUTENTICAZIONE E SICUREZZA 2FA ---

@app.route('/api/auth/verify-step1', methods=['POST'])
def api_verify_step1():
    """Verifica il PIN personale"""
    try:
        data = request.get_json(force=True) or {}
        pin = str(data.get('pin', '')).strip()
        if pin == AUTH_PIN:
            return jsonify({'success': True})
        return jsonify({'success': False, 'error': 'PIN non corretto'}), 401
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/auth/verify-step2', methods=['POST'])
def api_verify_step2():
    """Verifica il codice 2FA da Google Authenticator"""
    try:
        data = request.get_json(force=True) or {}
        pin = str(data.get('pin', '')).strip()
        totp = str(data.get('totp', '')).strip()
        
        if pin != AUTH_PIN:
            return jsonify({'success': False, 'error': 'PIN non valido'}), 401
            
        if verify_totp_code(TOTP_SECRET, totp):
            return jsonify({'success': True})
        return jsonify({'success': False, 'error': 'Codice Authenticator errato o scaduto'}), 401
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

# --- ROTTE API PRINCIPALI ---

@app.route('/api/emails')
def api_emails():
    try:
        force = request.args.get('force') == 'true'
        emails = ottieni_email_live(max_results=10, use_cache=not force)
        has_creds = get_gmail_service() is not None
        return jsonify({'emails': emails, 'connected': has_creds})
    except Exception as e:
        return jsonify({'emails': [], 'connected': False, 'error': str(e)})

@app.route('/api/email/<msg_id>')
def api_email_detail(msg_id):
    try:
        body = ottieni_corpo_email(msg_id)
        return jsonify({'id': msg_id, 'body': body})
    except Exception as e:
        return jsonify({'id': msg_id, 'body': f"Errore: {e}", 'error': str(e)}), 500

@app.route('/api/files')
def api_files():
    try:
        files = elenca_file_via_web()
        return jsonify({'files': files, 'dir': 'VIA-WEB'})
    except Exception as e:
        return jsonify({'files': [], 'error': str(e)}), 500

@app.route('/api/download/<path:filename>')
def api_download(filename):
    try:
        return send_from_directory(VIA_WEB_DIR, filename, as_attachment=True)
    except Exception as e:
        return jsonify({'error': f"File non trovato: {e}"}), 404

@app.route('/api/chat', methods=['POST'])
def api_chat():
    try:
        data = request.get_json(force=True) or {}
        user_message = data.get('message', '').strip()
        history = data.get('history', [])
        
        if not user_message:
            return jsonify({'error': 'Messaggio vuoto'}), 400
        
        api_key = leggi_chiave()
        if not api_key:
            return jsonify({'error': 'Chiave GEMINI_API_KEY non configurata sul server'}), 400

        client = genai.Client(api_key=api_key)
        system_instruction = carica_contesto_completo()

        contents = []
        for item in history[-6:]:
            role = "user" if item.get('isUser') else "model"
            contents.append(types.Content(
                role=role,
                parts=[types.Part.from_text(text=item.get('text', ''))]
            ))
        contents.append(types.Content(
            role="user",
            parts=[types.Part.from_text(text=user_message)]
        ))

        reply = None
        last_error = None

        for model_name in MODELS_TO_TRY:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=0.7
                    )
                )
                if response and response.text:
                    reply = response.text
                    break
            except Exception as e:
                last_error = e
                print(f"Tentativo con {model_name} fallito: {e}")
                continue

        if not reply:
            return jsonify({'error': f"Errore generazione AI: {last_error}"}), 500

        return jsonify({'reply': reply})

    except Exception as e:
        print("Errore globale in api_chat:", e)
        return jsonify({'error': str(e)}), 500

# --- FILE STATICI ---

@app.route('/')
def index_file():
    res = send_from_directory(BASE_DIR, 'index.html')
    res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    return res

@app.route('/<path:file_name>')
def static_files(file_name):
    if os.path.exists(os.path.join(BASE_DIR, file_name)):
        res = send_from_directory(BASE_DIR, file_name)
        res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        return res
    return send_from_directory(BASE_DIR, 'index.html')

if __name__ == '__main__':
    print(f"Mio Assistente in ascolto sulla porta {PORT} con 2FA TOTP attiva...")
    app.run(host='0.0.0.0', port=PORT, debug=False)
