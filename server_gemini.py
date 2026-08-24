import os
import sys
import base64
from flask import Flask, request, jsonify, send_from_directory
from google import genai
from google.genai import types
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build as build_google_service

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(BASE_DIR)
API_KEY_FILE = os.path.join(BASE_DIR, 'api_key.txt')

# Cerca token.json sia nella cartella corrente che nella cartella superiore
TOKEN_PATH = os.path.join(BASE_DIR, 'token.json')
if not os.path.exists(TOKEN_PATH):
    TOKEN_PATH = os.path.join(PARENT_DIR, 'Email', 'token.json')

# Porta dinamica per Render o porta 5500 in locale
PORT = int(os.environ.get('PORT', 5500))

app = Flask(__name__)

MODELS_TO_TRY = [
    'gemini-flash-latest',
    'gemini-3.5-flash',
    'gemini-3.7-flash',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite'
]

def leggi_chiave():
    if os.environ.get('GEMINI_API_KEY'):
        return os.environ.get('GEMINI_API_KEY').strip()
    if os.path.exists(API_KEY_FILE):
        with open(API_KEY_FILE, 'r', encoding='utf-8') as f:
            return f.read().strip()
    return ''

def get_gmail_service():
    if os.path.exists(TOKEN_PATH):
        try:
            creds = Credentials.from_authorized_user_file(TOKEN_PATH, ['https://www.googleapis.com/auth/gmail.readonly'])
            return build_google_service('gmail', 'v1', credentials=creds)
        except Exception as e:
            print("Errore credenziali Gmail:", e)
    return None

def ottieni_email_live(max_results=10):
    service = get_gmail_service()
    if not service:
        return []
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
        return email_list
    except Exception as e:
        print("Errore lettura Gmail:", e)
        return []

def ottieni_corpo_email(msg_id):
    service = get_gmail_service()
    if not service:
        return "Servizio Gmail non disponibile."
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

def elenca_file_drive():
    files_list = []
    search_dirs = [PARENT_DIR, BASE_DIR]
    seen = set()
    for s_dir in search_dirs:
        if os.path.exists(s_dir):
            for root, dirs, files in os.walk(s_dir):
                if 'cloudflared' in root or '.git' in root:
                    continue
                for f in files:
                    if f.endswith(('.md', '.docx', '.html', '.txt', '.pdf')):
                        if f not in seen:
                            seen.add(f)
                            full_path = os.path.join(root, f)
                            size_kb = round(os.path.getsize(full_path) / 1024, 1)
                            files_list.append({
                                'name': f,
                                'path': f,
                                'size': f"{size_kb} KB"
                            })
    return files_list

def carica_contesto_completo():
    contesto = (
        "Sei Mio Assistente AI, un tutor e assistente personale avanzato per uno studente delle superiori "
        "in AFM (Amministrazione, Finanza e Marketing) con l'obiettivo di lavorare nel settore bancario, "
        "ottenere la certificazione EFPA EIP e superare l'esame OCF. Rispondi sempre con precisione, in italiano.\n\n"
    )
    emails = ottieni_email_live(max_results=5)
    if emails:
        contesto += "--- ULTIME EMAIL RICEVUTE (GMAIL) ---\n"
        for em in emails:
            contesto += f"• Da: {em['sender']} | Oggetto: {em['subject']} | Data: {em['date']}\n  Anteprima: {em['snippet']}\n"
        contesto += "\n"

    return contesto

# --- ROTTE API ---

@app.route('/api/emails')
def api_emails():
    emails = ottieni_email_live(max_results=10)
    return jsonify({'emails': emails, 'connected': len(emails) > 0})

@app.route('/api/email/<msg_id>')
def api_email_detail(msg_id):
    body = ottieni_corpo_email(msg_id)
    return jsonify({'id': msg_id, 'body': body})

@app.route('/api/files')
def api_files():
    files = elenca_file_drive()
    return jsonify({'files': files})

@app.route('/api/chat', methods=['POST'])
def api_chat():
    try:
        data = request.get_json(force=True) or {}
        user_message = data.get('message', '')
        history = data.get('history', [])
        
        api_key = leggi_chiave()
        if not api_key:
            return jsonify({'error': 'Chiave API non configurata'}), 400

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
                continue

        if not reply:
            return jsonify({'error': f"Errore generazione: {last_error}"}), 500

        return jsonify({'reply': reply})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- FILE STATICI ---

@app.route('/')
def index_file():
    res = send_from_directory(BASE_DIR, 'index.html')
    res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    return res

@app.route('/<file_name>')
def static_files(file_name):
    if os.path.exists(os.path.join(BASE_DIR, file_name)):
        res = send_from_directory(BASE_DIR, file_name)
        res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        return res
    return send_from_directory(BASE_DIR, 'index.html')

if __name__ == '__main__':
    print(f"Mio Assistente in ascolto sulla porta {PORT}...")
    app.run(host='0.0.0.0', port=PORT, debug=False)
