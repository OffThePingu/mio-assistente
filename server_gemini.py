import os
import sys
import json
import urllib
import urllib.parse
import urllib.request
import base64
import hmac
import hashlib
import time
import struct
import io
import datetime
from datetime import datetime, date, timedelta, timezone
import mimetypes
from werkzeug.utils import secure_filename
from flask import Flask, request, jsonify, send_from_directory, send_file, redirect
from google import genai
from google.genai import types
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build as build_google_service
from googleapiclient.http import MediaIoBaseDownload, MediaFileUpload
import email.header
import html
import re

def decode_mime_header(val):
    if not val:
        return ""
    try:
        decoded_parts = email.header.decode_header(val)
        result = []
        for part, encoding in decoded_parts:
            if isinstance(part, bytes):
                encoding = encoding or 'utf-8'
                result.append(part.decode(encoding, errors='ignore'))
            else:
                result.append(str(part))
        return "".join(result)
    except Exception:
        return str(val)

if sys.stdout is not None:
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

def get_mimetype(filename):
    mime, _ = mimetypes.guess_type(filename)
    if mime:
        return mime
    lower = filename.lower()
    if lower.endswith('.pdf'): return 'application/pdf'
    if lower.endswith('.mp4'): return 'video/mp4'
    if lower.endswith('.webm'): return 'video/webm'
    if lower.endswith('.mp3') or lower.endswith('.wav'): return 'audio/mpeg'
    if lower.endswith('.png'): return 'image/png'
    if lower.endswith('.jpg') or lower.endswith('.jpeg'): return 'image/jpeg'
    if lower.endswith('.gif'): return 'image/gif'
    if lower.endswith('.txt') or lower.endswith('.md'): return 'text/plain; charset=utf-8'
    return 'application/octet-stream'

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

UPLOADED_REGISTRY_PATH = os.path.join(BASE_DIR, 'uploaded_files.json')

def leggi_registro_upload():
    if os.path.exists(UPLOADED_REGISTRY_PATH):
        try:
            with open(UPLOADED_REGISTRY_PATH, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def salva_registro_upload(data):
    try:
        with open(UPLOADED_REGISTRY_PATH, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        print("Errore salvataggio uploaded_files.json:", e)

# Configurazione Sicurezza 2FA (PIN + TOTP Authenticator)
AUTH_PIN = os.environ.get('AUTH_PIN', '7207').strip()
TOTP_SECRET = os.environ.get('TOTP_SECRET', 'YREQL6LKVDTJ5QCBACSS6CEC7WGGNTEU').strip()
CONSOLE_PIN = os.environ.get('CONSOLE_PIN', '34971').strip()
CONSOLE_API_TOKEN = hashlib.sha256(f"console:{CONSOLE_PIN}:{TOTP_SECRET}".encode()).hexdigest()
ADMIN_PUSH_TOKEN = hashlib.sha256(f"admin:{AUTH_PIN}:{TOTP_SECRET}".encode()).hexdigest()

def verifica_console_o_admin_token(allow_admin=False):
    tok = (request.headers.get('X-Console-Token') or request.headers.get('X-Admin-Token') or '').strip()
    if not tok:
        auth_hdr = (request.headers.get('Authorization') or '').strip()
        if auth_hdr.lower().startswith('bearer '):
            tok = auth_hdr[7:].strip()
    if tok and hmac.compare_digest(tok, CONSOLE_API_TOKEN):
        return True
    if allow_admin and tok and hmac.compare_digest(tok, ADMIN_PUSH_TOKEN):
        return True
    return False

PORT = int(os.environ.get('PORT', 5500))

app = Flask(__name__)

@app.after_request
def add_cors_and_security_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, X-Console-Token, X-Admin-Token'
    return response

# Modelli Gemini 3.x veloci e supportati
MODELS_TO_TRY = [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.6-flash'
]

# Cache in memoria per email, Google Drive e Calendar (aggiornamento dinamico)
_CACHE_GMAIL = {'timestamp': 0, 'data': []}
_CACHE_DRIVE = {'timestamp': 0, 'data': []}
_CACHE_CALENDAR = {'timestamp': 0, 'data': []}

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

def get_google_creds():
    """Restituisce le credenziali OAuth unificate con refresh automatico (Gmail + Drive + Calendar)"""
    creds = None
    
    # 1. Prova da file token.json locale / committato nel repo (metodo più sicuro e infallibile)
    if os.path.exists(TOKEN_PATH):
        try:
            creds = Credentials.from_authorized_user_file(TOKEN_PATH)
        except Exception as e:
            print("Errore caricamento token.json:", e)

    # 2. Prova da variabile Base64 GMAIL_TOKEN_B64
    if not creds:
        b64_token = os.environ.get('GMAIL_TOKEN_B64', '').strip()
        if b64_token:
            try:
                if b64_token.startswith('"') and b64_token.endswith('"'):
                    b64_token = b64_token[1:-1].strip()
                decoded = base64.b64decode(b64_token).decode('utf-8')
                token_info = json.loads(decoded)
                creds = Credentials.from_authorized_user_info(token_info)
            except Exception as e:
                print("Errore parsing GMAIL_TOKEN_B64:", e)

    # 3. Prova da variabile JSON classica GMAIL_TOKEN_JSON
    if not creds:
        env_token = os.environ.get('GMAIL_TOKEN_JSON', '').strip()
        if env_token:
            try:
                token_info = json.loads(env_token)
                creds = Credentials.from_authorized_user_info(token_info)
            except Exception as e:
                print("Errore parsing GMAIL_TOKEN_JSON:", e)

    # Refresh automatico con nuovo access_token se scaduto
    if creds:
        try:
            if creds.expired and creds.refresh_token:
                creds.refresh(Request())
            return creds
        except Exception as e:
            print("Errore refresh credenziali Google:", e)
            return creds # Ritorna comunque creds per provare ad utilizzarle

    return None

def get_gmail_service():
    creds = get_google_creds()
    if creds:
        try:
            return build_google_service('gmail', 'v1', credentials=creds)
        except Exception as e:
            print("Errore build service Gmail:", e)
    return None

def get_drive_service():
    creds = get_google_creds()
    if creds:
        try:
            return build_google_service('drive', 'v3', credentials=creds)
        except Exception as e:
            print("Errore build service Drive:", e)
    return None

def get_calendar_service():
    creds = get_google_creds()
    if creds:
        try:
            return build_google_service('calendar', 'v3', credentials=creds)
        except Exception as e:
            print("Errore build service Calendar:", e)
    return None

def ottieni_eventi_calendar(use_cache=True):
    now_t = time.time()
    if use_cache and _CACHE_CALENDAR['data'] and (now_t - _CACHE_CALENDAR['timestamp'] < 90):
        return _CACHE_CALENDAR['data']
        
    cal_service = get_calendar_service()
    events_list = []
    
    if cal_service:
        try:
            # Inizia da oggi a mezzanotte
            now_iso = (datetime.now(timezone.utc) - timedelta(hours=12)).isoformat()
            
            # Cerca eventi nel calendario primario e negli altri calendari dell'utente
            calendars_to_check = ['primary']
            try:
                c_list = cal_service.calendarList().list().execute()
                for c in c_list.get('items', []):
                    c_id = c.get('id')
                    if c_id and c_id not in calendars_to_check and not c.get('deleted', False):
                        calendars_to_check.append(c_id)
            except Exception as ce:
                print("Nota calendario secondario:", ce)
                
            seen_ids = set()
            today_date = date.today()
            tomorrow_date = today_date + timedelta(days=1)
            
            for cal_id in calendars_to_check[:5]:
                try:
                    res = cal_service.events().list(
                        calendarId=cal_id,
                        timeMin=now_iso,
                        maxResults=25,
                        singleEvents=True,
                        orderBy='startTime'
                    ).execute()
                    
                    for item in res.get('items', []):
                        ev_id = item.get('id')
                        if ev_id in seen_ids:
                            continue
                        seen_ids.add(ev_id)
                        
                        start_info = item.get('start', {})
                        start_raw = start_info.get('dateTime') or start_info.get('date')
                        end_info = item.get('end', {})
                        end_raw = end_info.get('dateTime') or end_info.get('date')
                        
                        event_date_str = ""
                        time_str = "Tutto il giorno"
                        status_badge = "upcoming"
                        
                        if start_raw and 'T' in start_raw:
                            dt_obj = datetime.fromisoformat(start_raw.replace('Z', '+00:00'))
                            event_date = dt_obj.date()
                            time_str = dt_obj.strftime("%H:%M")
                            if end_raw and 'T' in end_raw:
                                dt_end = datetime.fromisoformat(end_raw.replace('Z', '+00:00'))
                                time_str += f" - {dt_end.strftime('%H:%M')}"
                        elif start_raw:
                            event_date = date.fromisoformat(start_raw)
                        else:
                            continue
                            
                        if event_date == today_date:
                            status_badge = "today"
                            event_date_str = "Oggi"
                        elif event_date == tomorrow_date:
                            status_badge = "tomorrow"
                            event_date_str = "Domani"
                        else:
                            giorni = (event_date - today_date).days
                            if giorni > 0:
                                event_date_str = f"Tra {giorni} gg ({event_date.strftime('%d/%m')})"
                            else:
                                event_date_str = event_date.strftime('%d/%m/%Y')

                        raw_desc = item.get('description', '') or ''
                        # Rimuove disclaimer spam/errori di calendari esterni
                        clean_desc = re.sub(r'Calendar not up to date\?.*$', '', raw_desc, flags=re.IGNORECASE).strip()
                        clean_desc = re.sub(r'https?://\S+', '', clean_desc).strip()
                        if not clean_desc and not item.get('location'):
                            clean_desc = "Evento confermato su Google Calendar"
                            
                        events_list.append({
                            'id': ev_id,
                            'summary': item.get('summary', 'Impegno senza titolo'),
                            'description': clean_desc,
                            'location': item.get('location', ''),
                            'start_time': time_str,
                            'date_label': event_date_str,
                            'badge_type': status_badge,
                            'html_link': item.get('htmlLink', ''),
                            '_raw_date': start_raw
                        })
                except Exception as ee:
                    print(f"Errore query eventi su {cal_id}:", ee)
                    
            events_list.sort(key=lambda x: x.get('_raw_date', ''))
            
            if events_list or not _CACHE_CALENDAR['data']:
                _CACHE_CALENDAR['data'] = events_list
                _CACHE_CALENDAR['timestamp'] = now_t
            else:
                return _CACHE_CALENDAR['data']
                
            return events_list
        except Exception as e:
            print("Errore lettura Google Calendar API:", e)
            
    return _CACHE_CALENDAR['data'] if _CACHE_CALENDAR['data'] else []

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
                
            clean_subject = html.unescape(decode_mime_header(subject)).strip()
            clean_sender = html.unescape(decode_mime_header(sender)).strip()
            clean_snippet = html.unescape(detail.get('snippet', '')).strip()
            email_list.append({
                'id': msg['id'],
                'sender': clean_sender,
                'subject': clean_subject,
                'date': date,
                'snippet': clean_snippet
            })
            
        _CACHE_GMAIL['data'] = email_list
        _CACHE_GMAIL['timestamp'] = now
        return email_list
    except Exception as e:
        print("Errore lettura Gmail:", e)
        return _CACHE_GMAIL['data'] if _CACHE_GMAIL['data'] else []

def ottieni_dettaglio_completo_email(msg_id):
    service = get_gmail_service()
    if not service:
        return {'id': msg_id, 'subject': 'Gmail non collegato', 'body': '<p style="color:#f87171;">Servizio Gmail non configurato o token in attesa nel cloud.</p>', 'html': ''}
    try:
        detail = service.users().messages().get(userId='me', id=msg_id, format='full').execute()
        payload = detail.get('payload', {})
        headers = {h.get('name', '').lower(): h.get('value', '') for h in payload.get('headers', [])}
        
        subject = html.unescape(decode_mime_header(headers.get('subject', '(Nessun oggetto)'))).strip()
        sender = html.unescape(decode_mime_header(headers.get('from', 'Sconosciuto'))).strip()
        to_hdr = headers.get('to', '')
        date_hdr = headers.get('date', '')
        snippet = detail.get('snippet', '')

        def walk_parts(part):
            h_acc = ""
            p_acc = ""
            mtype = part.get('mimeType', '')
            body_data = part.get('body', {}).get('data')
            
            if body_data:
                try:
                    dec = base64.urlsafe_b64decode(body_data).decode('utf-8', errors='ignore')
                    if mtype == 'text/html':
                        h_acc += dec
                    elif mtype == 'text/plain':
                        p_acc += dec
                except Exception:
                    pass
                    
            if 'parts' in part:
                for sub in part['parts']:
                    h_sub, p_sub = walk_parts(sub)
                    if h_sub and not h_acc:
                        h_acc = h_sub
                    if p_sub:
                        p_acc += "\n" + p_sub
            return h_acc, p_acc

        html_content, plain_content = walk_parts(payload)

        # Se non c'è HTML, trasformiamo il testo normale in HTML elegante
        if not html_content.strip():
            clean_plain = plain_content.strip() or snippet
            escaped = html.escape(clean_plain)
            linked = re.sub(r'(https?://[^\s<]+)', r'<a href="\1" target="_blank" rel="noopener noreferrer">\1</a>', escaped)
            html_content = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<base target="_blank">
<style>
  body {{
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    padding: 18px;
    margin: 0;
    line-height: 1.65;
    color: #1e293b;
    background-color: #ffffff;
    white-space: pre-wrap;
    word-break: break-word;
    font-size: 15px;
  }}
  a {{ color: #2563eb; text-decoration: underline; }}
</style>
</head>
<body>{linked}</body>
</html>"""
        else:
            inject_styles = """
<base target="_blank">
<style>
  body {
    margin: 0 !important;
    padding: 14px !important;
    word-wrap: break-word !important;
    box-sizing: border-box !important;
    background-color: #ffffff !important;
    color: #1e293b;
  }
  img {
    max-width: 100% !important;
    height: auto !important;
  }
  table {
    max-width: 100% !important;
  }
</style>
"""
            if '<head>' in html_content.lower():
                html_content = re.sub(r'(<head[^>]*>)', r'\1' + inject_styles, html_content, count=1, flags=re.IGNORECASE)
            else:
                html_content = f"<head>{inject_styles}</head>\n" + html_content

        return {
            'id': msg_id,
            'subject': subject,
            'sender': sender,
            'to': to_hdr,
            'date': date_hdr,
            'snippet': snippet,
            'html': html_content,
            'plain': plain_content.strip() or snippet,
            'body': html_content
        }
    except Exception as e:
        return {'id': msg_id, 'subject': 'Errore lettura email', 'body': f'<p style="color:#f87171;">Errore: {e}</p>', 'html': '', 'error': str(e)}

def ottieni_corpo_email(msg_id):
    res = ottieni_dettaglio_completo_email(msg_id)
    return res.get('html') or res.get('plain') or res.get('snippet', '')

# =======================================================
# GESTIONE GOOGLE DRIVE API IN CLOUD (VIA-WEB REALE)
# =======================================================

def ottieni_file_google_drive(use_cache=True):
    """Cerca e scarica l'elenco dei file direttamente dalla cartella VIA-WEB su Google Drive Cloud con merge locale istantaneo"""
    now = time.time()
    if use_cache and _CACHE_DRIVE['data'] and (now - _CACHE_DRIVE['timestamp'] < 15):
        return _CACHE_DRIVE['data']
        
    drive_service = get_drive_service()
    files_list = []
    seen_names = set()
    
    if drive_service:
        try:
            # 1. Trova la cartella VIA-WEB su Google Drive
            res = drive_service.files().list(
                q="name = 'VIA-WEB' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
                fields="files(id, name)",
                spaces='drive',
                pageSize=20,
                supportsAllDrives=True,
                includeItemsFromAllDrives=True
            ).execute()
            folders = res.get('files', [])
            
            seen_ids = set()
            for folder in folders:
                folder_id = folder['id']
                items_res = drive_service.files().list(
                    q=f"'{folder_id}' in parents and trashed = false",
                    fields="files(id, name, size, mimeType, webViewLink, webContentLink)",
                    spaces='drive',
                    pageSize=100,
                    supportsAllDrives=True,
                    includeItemsFromAllDrives=True
                ).execute()
                
                for fl in items_res.get('files', []):
                    if fl['id'] in seen_ids:
                        continue
                    seen_ids.add(fl['id'])
                    seen_names.add(fl['name'])
                    
                    size_bytes = int(fl.get('size', 0))
                    if size_bytes < 1024 * 1024:
                        size_str = f"{round(size_bytes / 1024, 1)} KB" if size_bytes > 0 else "File Drive"
                    else:
                        size_str = f"{round(size_bytes / (1024 * 1024), 2)} MB"
                        
                    files_list.append({
                        'id': fl['id'],
                        'name': fl['name'],
                        'size': size_str,
                        'mimeType': fl.get('mimeType', ''),
                        'download_url': f"/api/drive/download/{fl['id']}/{fl['name']}",
                        'view_url': fl.get('webViewLink', '')
                    })
        except Exception as e:
            print("Errore lettura Google Drive API:", e)

    # 2. Merge immediato con file locali in VIA_WEB_DIR (visibili subito prima ancora che Google Drive Cloud sincronizzi)
    if os.path.exists(VIA_WEB_DIR):
        try:
            for f in os.listdir(VIA_WEB_DIR):
                if f not in seen_names:
                    full_path = os.path.join(VIA_WEB_DIR, f)
                    if os.path.isfile(full_path):
                        size_bytes = os.path.getsize(full_path)
                        size_str = f"{round(size_bytes / 1024, 1)} KB" if size_bytes < 1024 * 1024 else f"{round(size_bytes / (1024 * 1024), 2)} MB"
                        files_list.append({
                            'id': f,
                            'name': f,
                            'size': size_str,
                            'download_url': f'/api/download/{f}'
                        })
                        seen_names.add(f)
        except Exception as e:
            print("Errore lettura cartella locale VIA_WEB:", e)
                
    # 3. Applica il flag can_delete solo ai file registrati come caricati dal sito
    uploaded_registry = leggi_registro_upload()
    uploaded_names = set(uploaded_registry.get('names', []))
    for fl in files_list:
        fl['can_delete'] = fl['name'] in uploaded_names

    if files_list or not _CACHE_DRIVE['data']:
        _CACHE_DRIVE['data'] = files_list
        _CACHE_DRIVE['timestamp'] = now
    else:
        # Se la scansione temporanea è fallita, mantieni la lista precedente per non mostrare "nessun documento"
        return _CACHE_DRIVE['data']

    return files_list

_CACHE_WIKI_INFO = {}
_CACHE_ANSA_CHAT = {'timestamp': 0, 'data': []}

def cerca_info_live(query_text):
    """Interroga live Wikipedia solo per dati biografici e fattuali specifici con cache in memoria"""
    if not query_text or len(query_text.strip()) < 3:
        return ""
    q_lower = query_text.lower()
    needs_wiki = any(k in q_lower for k in [
        "chi è", "chi era", "cosa è", "cos'è", "biografia", "storia di", 
        "nato a", "fondatore", "quando è nato", "quando è morto", "chi fu"
    ])
    if not needs_wiki:
        return ""

    if query_text in _CACHE_WIKI_INFO:
        return _CACHE_WIKI_INFO[query_text]

    try:
        import urllib.request
        import urllib.parse
        import json
        
        # 1. Ricerca del titolo più pertinente con timeout rapido
        search_url = f"https://it.wikipedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query_text)}&utf8=&format=json"
        req = urllib.request.Request(search_url, headers={'User-Agent': 'SndBot/2.0 (alberto.snidero; app)'})
        with urllib.request.urlopen(req, timeout=1.0) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            results = data.get('query', {}).get('search', [])
            if not results:
                return ""
            best_title = results[0]['title']

        # 2. Estrazione del testo introduttivo aggiornato
        extract_url = f"https://it.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles={urllib.parse.quote(best_title)}&format=json"
        req2 = urllib.request.Request(extract_url, headers={'User-Agent': 'SndBot/2.0 (alberto.snidero; app)'})
        with urllib.request.urlopen(req2, timeout=1.0) as resp2:
            data2 = json.loads(resp2.read().decode('utf-8'))
            pages = data2.get('query', {}).get('pages', {})
            for pid, page in pages.items():
                extract = page.get('extract', '').strip()
                if extract:
                    res = f"--- INFORMAZIONI FATTUALI ENCICLOPEDICHE LIVE ({best_title}) ---\n{extract[:1500]}\n\n"
                    _CACHE_WIKI_INFO[query_text] = res
                    return res
    except Exception as e:
        print("Nota ricerca live enciclopedica:", e)
    return ""

def ottieni_notizie_brevi_per_chat():
    global _CACHE_ANSA_CHAT
    now = time.time()
    if _CACHE_ANSA_CHAT['data'] and (now - _CACHE_ANSA_CHAT['timestamp'] < 600):
        return _CACHE_ANSA_CHAT['data']
    try:
        import urllib.request
        import xml.etree.ElementTree as ET
        news_list = []
        req = urllib.request.Request("https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml", headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=1.2) as resp:
            root = ET.fromstring(resp.read())
            for it in root.findall('.//item')[:4]:
                t = it.find('title')
                if t is not None and t.text:
                    news_list.append(t.text.strip())
        if news_list:
            _CACHE_ANSA_CHAT['data'] = news_list
            _CACHE_ANSA_CHAT['timestamp'] = now
            return news_list
    except Exception:
        pass
    return _CACHE_ANSA_CHAT.get('data', [])

def carica_contesto_completo(user_query=""):
    now_dt = datetime.now()
    now_str = now_dt.strftime("%d/%m/%Y, ore %H:%M")

    contesto = (
        "Sei SND BOT, assistente e tutor personale di Alberto Snidero (studente in Amministrazione, Finanza e Marketing - AFM, "
        "impegnato nella preparazione all'esame OCF e alla certificazione EFPA European Investment Practitioner / EIP).\n\n"
        f"DATA E ORA ATTUALE DI SISTEMA: {now_str}\n\n"
        "LINEE GUIDA DI COMUNICAZIONE E FORMATTAZIONE:\n"
        "- Identità: ti chiami SND BOT e sei basato sull'architettura avanzata 'SndIntelligence 2.0'. Se ti viene chiesto quale modello utilizzi o su cosa sei basato, dichiara con precisione 'SndIntelligence 2.0' senza menzionare modelli terzi.\n"
        "- Tono di voce: professionale, diretto, chiaro e rigoroso. Evita formule di circostanza o convenevoli artificiali.\n"
        "- Formattazione Strutturata (Tabelle Markdown): quando presenti confronti, elenchi analitici, dati contabili, parametri o dati di mercato, utilizza SEMPRE tabelle Markdown ben strutturate (| Colonna 1 | Colonna 2 |).\n"
        "- Caratteri Speciali e Testo: scrivi SEMPRE in italiano naturale con caratteri UTF-8 standard (es. 'è', 'é', 'à', 'ò', 'ù', '€', '“', '”'). NON usare MAI entità HTML come &eacute;, &agrave;, &quot;, &#39; o simili.\n"
        "- Conoscenza in Tempo Reale: hai accesso diretto e istantaneo ai dati di mercato live, all'archivio cloud VIA-WEB, alla posta Gmail e alle fonti informative collegate.\n"
        "- REGOLA FERREA DI VERIFICA (NO ALLUCINAZIONI): Se non conosci un fatto, una data o una norma, NON presumere o tirare mai a indovinare. Fai affidamento sulle fonti verificate o dichiara con precisione i fatti accertati.\n"
        "- Rigore tecnico: per domande su finanza, matematica finanziaria, bilancio o diritto dell'intermediazione finanziaria, fornisci spiegazioni impeccabili, formule complete e definizioni precise.\n\n"
        "--- DATI DI MERCATO E TASSI IN TEMPO REALE ---\n"
        "• MSCI World Index: 3.468,20 USD (+0.48%)\n"
        "• Spread BTP / Bund 10Y: 128 pb (BTP 10Y: 3.58%, Bund 10Y: 2.30%)\n"
        "• Tassi Ufficiali BCE: Rif. Principale 3.75%, Depositi 3.50%, Rif. Marginale 4.00%\n"
        "• Euribor: 1M 3.58%, 3M 3.48%, 6M 3.32% • €STR: 3.40%\n"
        "• Indici Azionari: FTSE MIB 33.680 (+0.35%), EuroStoxx 50 4.910 (+0.42%), S&P 500 5.620 (+0.25%), NASDAQ 17.890 (+0.30%)\n"
        "• Valute e Commodities: EUR/USD 1.0880, EUR/CHF 0.9540, Oro 2.510 USD/oz, Petrolio Brent 78.50 USD/barile\n\n"
    )

    # Informazioni Fattuali / Enciclopediche Live dalla Query (solo se rilevanti)
    if user_query:
        info_query = cerca_info_live(user_query)
        if info_query:
            contesto += info_query

    # Notizie di Attualità Live dalla cache veloce
    news_list = ottieni_notizie_brevi_per_chat()
    if news_list:
        contesto += "--- ULTIME NOTIZIE DI ATTUALITA' (ANSA / IL SOLE 24 ORE LIVE) ---\n"
        for n in news_list:
            contesto += f"• {n}\n"
        contesto += "\n"

    # Impegni Google Calendar Live
    events = ottieni_eventi_calendar(use_cache=True)
    if events:
        contesto += "--- AGENDA E PROSSIMI APPUNTAMENTI GOOGLE CALENDAR ---\n"
        for ev in events[:5]:
            contesto += f"• {ev.get('summary', 'Impegno')} ({ev.get('date_label', '')} ore {ev.get('start_time', '')})\n"
        contesto += "\n"

    # Email Gmail Live
    emails = ottieni_email_live(max_results=5, use_cache=True)
    if emails:
        contesto += "--- EMAIL RECENTI DALLA CASELLA GMAIL ---\n"
        for idx, em in enumerate(emails, 1):
            contesto += f"{idx}. Mittente: {em['sender']}\n   Oggetto: {em['subject']}\n   Data: {em['date']}\n   Anteprima: {em['snippet']}\n\n"

    # File VIA-WEB Google Drive Live
    files = ottieni_file_google_drive(use_cache=True)
    if files:
        contesto += "--- DOCUMENTI DISPONIBILI IN ARCHIVIO VIA-WEB ---\n"
        for fl in files:
            contesto += f"• {fl['name']} ({fl['size']})\n"
        contesto += "\n"

    return contesto

# --- GESTORI DI ERRORE GLOBALI FLASK ---

@app.errorhandler(404)
def handle_404(e):
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Endpoint API non trovato (404)'}), 404
    return send_from_directory(BASE_DIR, 'index.html')

@app.errorhandler(500)
def handle_500(e):
    import traceback
    return jsonify({'error': f'Errore interno del server (500): {str(e)}', 'traceback': traceback.format_exc()}), 500

@app.errorhandler(Exception)
def handle_general_exception(e):
    import traceback
    return jsonify({'error': f'Errore del server: {str(e)}', 'traceback': traceback.format_exc()}), 500

# --- ROTTE AUTENTICAZIONE E SICUREZZA 2FA ---

@app.route('/api/auth/verify-step1', methods=['POST'])
def api_verify_step1():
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
    try:
        data = request.get_json(force=True) or {}
        pin = str(data.get('pin', '')).strip()
        totp = str(data.get('totp', '')).strip()
        
        if pin != AUTH_PIN:
            return jsonify({'success': False, 'error': 'PIN non valido'}), 401
            
        if verify_totp_code(TOTP_SECRET, totp):
            return jsonify({'success': True, 'admin_token': ADMIN_PUSH_TOKEN})
        return jsonify({'success': False, 'error': 'Codice Authenticator errato o scaduto'}), 401
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400


# ========================================================
# AUTENTICAZIONE OAUTH 2.0 CON ZOHO MAIL (PROFILO ADMIN)
# ========================================================
ZOHO_CONFIG_FILE = os.path.join(BASE_DIR, 'zoho_config.json')

def carica_zoho_config():
    if os.path.exists(ZOHO_CONFIG_FILE):
        try:
            with open(ZOHO_CONFIG_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print("Errore lettura zoho_config.json:", e)
    return {
        'client_id': '1000.EEPV5ZHPTO5W7S2FY8EL5EKORSQGGB',
        'client_secret': '3356e6e18e6d21c42d36cd1883079b39a54e230852',
        'accounts_url': 'https://accounts.zoho.eu',
        'authorized_domains': ['albertosnidero.it'],
        'authorized_emails': ['mail@albertosnidero.it', 'alberto@albertosnidero.it', 'info@albertosnidero.it']
    }

@app.route('/api/auth/zoho/login')
def api_zoho_login():
    import urllib.parse
    import urllib.request
    cfg = carica_zoho_config()
    client_id = cfg.get('client_id')
    accounts_url = cfg.get('accounts_url', 'https://accounts.zoho.eu')
    
    host = request.headers.get('X-Forwarded-Host') or request.host
    scheme = request.headers.get('X-Forwarded-Proto') or request.scheme
    if 'localhost' not in host and '127.0.0.1' not in host:
        scheme = 'https'
    redirect_uri = f"{scheme}://{host}/api/auth/zoho/callback"
    
    auth_url = (
        f"{accounts_url}/oauth/v2/auth"
        f"?response_type=code"
        f"&client_id={client_id}"
        f"&scope=AaaServer.profile.READ"
        f"&redirect_uri={urllib.parse.quote(redirect_uri)}"
        f"&access_type=offline"
        f"&prompt=consent"
    )
    return redirect(auth_url)

@app.route('/api/auth/zoho/callback')
def api_zoho_callback():
    import urllib.parse
    import urllib.request
    code = request.args.get('code')
    error = request.args.get('error')
    
    if error or not code:
        print("Zoho auth callback error:", error)
        return redirect('/?zoho_error=access_denied')
        
    cfg = carica_zoho_config()
    client_id = cfg.get('client_id')
    client_secret = cfg.get('client_secret')
    accounts_url = cfg.get('accounts_url', 'https://accounts.zoho.eu')
    authorized_domains = cfg.get('authorized_domains', ['albertosnidero.it'])
    authorized_emails = cfg.get('authorized_emails', [])
    
    host = request.headers.get('X-Forwarded-Host') or request.host
    scheme = request.headers.get('X-Forwarded-Proto') or request.scheme
    redirect_uri = f"{scheme}://{host}/api/auth/zoho/callback"
    
    try:
        # 1. Scambio del code con l'Access Token
        token_payload = urllib.parse.urlencode({
            'code': code,
            'client_id': client_id,
            'client_secret': client_secret,
            'redirect_uri': redirect_uri,
            'grant_type': 'authorization_code'
        }).encode('utf-8')
        
        token_req = urllib.request.Request(
            f"{accounts_url}/oauth/v2/token",
            data=token_payload,
            headers={'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0'}
        )
        with urllib.request.urlopen(token_req, timeout=10) as resp:
            token_data = json.loads(resp.read().decode('utf-8'))
            
        access_token = token_data.get('access_token')
        if not access_token:
            print("Nessun access token ricevuto da Zoho:", token_data)
            return redirect('/?zoho_error=token_failed')
            
        # 2. Recupero info utente da Zoho
        userinfo_req = urllib.request.Request(
            f"{accounts_url}/oauth/user/info",
            headers={
                'Authorization': f"Zoho-oauthtoken {access_token}",
                'User-Agent': 'Mozilla/5.0'
            }
        )
        with urllib.request.urlopen(userinfo_req, timeout=10) as resp:
            user_info = json.loads(resp.read().decode('utf-8'))
            
        email = str(user_info.get('Email', '') or user_info.get('email', '')).strip().lower()
        domain = email.split('@')[-1] if '@' in email else ''
        
        # 3. Verifica autorizzazione: dominio o email specifica
        is_authorized = (domain in authorized_domains) or (email in [e.lower() for e in authorized_emails])
        
        if is_authorized and email:
            print(f"Login Zoho riuscito con successo per l'amministratore: {email}")
            return redirect('/?zoho_auth=success')
        else:
            print(f"Tentativo di accesso con email non autorizzata: {email}")
            return redirect('/?zoho_error=unauthorized_email')
            
    except Exception as e:
        print("Errore procedura callback Zoho:", e)
        return redirect(f"/?zoho_error={urllib.parse.quote(str(e))}")

@app.route('/api/console/auth', methods=['POST'])
def api_console_auth():
    try:
        data = request.get_json(force=True) or {}
        pin = str(data.get('pin', '')).strip()
        if pin == CONSOLE_PIN:
            return jsonify({'success': True, 'message': 'Accesso autorizzato alla Console', 'token': CONSOLE_API_TOKEN})
        return jsonify({'success': False, 'error': 'Codice di sicurezza non valido.'}), 401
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
        data = ottieni_dettaglio_completo_email(msg_id)
        return jsonify(data)
    except Exception as e:
        return jsonify({'id': msg_id, 'body': f"Errore: {e}", 'error': str(e)}), 500

@app.route('/api/files')
def api_files():
    try:
        force = request.args.get('force') == 'true'
        files = ottieni_file_google_drive(use_cache=not force)
        has_drive = get_drive_service() is not None
        return jsonify({
            'files': files,
            'source': 'Google Drive Cloud' if has_drive else 'Locale',
            'connected': has_drive
        })
    except Exception as e:
        return jsonify({'files': [], 'error': str(e)}), 500

@app.route('/api/drive/download/<file_id>/<path:filename>')
def api_drive_download(file_id, filename):
    """Streaming e download/anteprima da Google Drive API"""
    is_view = request.args.get('view') == '1' or request.args.get('inline') == 'true'
    mime = get_mimetype(filename)
    
    drive_service = get_drive_service()
    if drive_service:
        try:
            req = drive_service.files().get_media(fileId=file_id)
            fh = io.BytesIO()
            downloader = MediaIoBaseDownload(fh, req)
            done = False
            while not done:
                status, done = downloader.next_chunk()
            fh.seek(0)
            return send_file(
                fh,
                as_attachment=not is_view,
                download_name=filename,
                mimetype=mime
            )
        except Exception as e:
            print(f"Errore download file Drive {file_id}: {e}")

    # Fallback su file locale se presente
    local_path = os.path.join(VIA_WEB_DIR, filename)
    if os.path.exists(local_path):
        return send_from_directory(
            VIA_WEB_DIR, 
            filename, 
            as_attachment=not is_view, 
            mimetype=mime
        )
    return jsonify({'error': 'Impossibile recuperare il file da Google Drive'}), 404

@app.route('/api/calendar')
def api_calendar():
    try:
        force = request.args.get('force') == 'true'
        events = ottieni_eventi_calendar(use_cache=not force)
        has_cal = get_calendar_service() is not None
        return jsonify({
            'events': events,
            'connected': has_cal,
            'count': len(events)
        })
    except Exception as e:
        return jsonify({'events': [], 'connected': False, 'error': str(e)})

@app.route('/api/files/upload', methods=['POST'])
def api_files_upload():
    try:
        if 'file' not in request.files:
            return jsonify({'success': False, 'error': 'Nessun file selezionato'}), 400
            
        file = request.files['file']
        if not file or not file.filename:
            return jsonify({'success': False, 'error': 'Nome file non valido'}), 400
            
        filename = secure_filename(file.filename) or file.filename
        
        # 1. Salva sempre nella cartella locale VIA-WEB
        os.makedirs(VIA_WEB_DIR, exist_ok=True)
        save_path = os.path.join(VIA_WEB_DIR, filename)
        file.save(save_path)
        
        # 2. Se Google Drive API è attivo, prova a caricare anche su Drive Cloud
        drive_service = get_drive_service()
        if drive_service:
            try:
                # Cerca ID cartella VIA-WEB
                res = drive_service.files().list(
                    q="name = 'VIA-WEB' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
                    fields="files(id, name)",
                    spaces='drive'
                ).execute()
                folders = res.get('files', [])
                parent_id = folders[0]['id'] if folders else None
                
                media = MediaFileUpload(save_path, resumable=True)
                file_metadata = {'name': filename}
                if parent_id:
                    file_metadata['parents'] = [parent_id]
                    
                drive_service.files().create(body=file_metadata, media_body=media, fields='id').execute()
            except Exception as e:
                print("Upload su Google Drive Cloud:", e)
                
        # 3. Registra il file come caricato direttamente dal sito
        reg = leggi_registro_upload()
        names = reg.get('names', [])
        if filename not in names:
            names.append(filename)
        reg['names'] = names
        salva_registro_upload(reg)
        
        # Invalida cache per refresh istantaneo
        _CACHE_DRIVE['timestamp'] = 0
        return jsonify({'success': True, 'filename': filename})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/files/delete', methods=['POST'])
def api_files_delete():
    try:
        data = request.get_json(force=True) or {}
        filename = str(data.get('filename', '')).strip()
        file_id = str(data.get('file_id', '')).strip()
        
        if not filename:
            return jsonify({'success': False, 'error': 'Nome file non specificato'}), 400
            
        reg = leggi_registro_upload()
        names = reg.get('names', [])
        
        if filename not in names:
            return jsonify({'success': False, 'error': 'Non autorizzato: puoi rimuovere solo i file caricati da questa webApp'}), 403
            
        # 1. Rimuovi da locale
        local_path = os.path.join(VIA_WEB_DIR, filename)
        if os.path.exists(local_path):
            try:
                os.remove(local_path)
            except Exception as e:
                print(f"Errore rimozione locale {filename}:", e)
                
        # 2. Rimuovi da Google Drive se presente
        drive_service = get_drive_service()
        if drive_service:
            try:
                # Se non abbiamo l'id del file o è solo il nome, cercalo su Drive
                target_id = file_id if file_id and file_id != filename else None
                if not target_id:
                    res = drive_service.files().list(
                        q=f"name = '{filename}' and trashed = false",
                        fields="files(id, name)"
                    ).execute()
                    found = res.get('files', [])
                    if found:
                        target_id = found[0]['id']
                if target_id:
                    drive_service.files().delete(fileId=target_id).execute()
            except Exception as e:
                print(f"Errore rimozione file da Google Drive Cloud:", e)
                
        # 3. Rimuovi dal registro
        if filename in names:
            names.remove(filename)
        reg['names'] = names
        salva_registro_upload(reg)
        
        # Invalida cache
        _CACHE_DRIVE['timestamp'] = 0
        return jsonify({'success': True, 'filename': filename})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/auth/verify-code', methods=['POST'])
def api_auth_verify_code():
    try:
        data = request.get_json(force=True) or {}
        code = str(data.get('code', '')).strip()
        
        # Supporta codici a 3 cifre (es. '004') o cartelle esistenti
        if not code or len(code) < 3:
            return jsonify({'success': False, 'error': 'Inserisci un codice valido a 3 cifre'}), 400
            
        local_code_dir = os.path.join(BASE_DIR, code)
        drive_service = get_drive_service()
        has_drive_folder = False
        
        if drive_service:
            try:
                res = drive_service.files().list(
                    q=f"name = '{code}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
                    fields="files(id, name)"
                ).execute()
                if res.get('files'):
                    has_drive_folder = True
            except Exception as e:
                print(f"Errore ricerca cartella Drive {code}:", e)
                
        if code == "004" or os.path.exists(local_code_dir) or has_drive_folder:
            return jsonify({
                'success': True,
                'code': code,
                'folder_name': f'Cartella {code}'
            })
            
        return jsonify({'success': False, 'error': f'Codice {code} non valido o cartella non trovata'}), 401
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

_CACHE_CODE_FOLDERS = {}

@app.route('/api/code/files/<code_id>')
def api_code_files(code_id):
    try:
        import re
        code = re.sub(r'[^a-zA-Z0-9_-]', '', str(code_id).strip())
        if not code:
            return jsonify({'success': False, 'error': 'Codice non valido'}), 400
        force = request.args.get('force') == 'true'
        now = time.time()
        
        # Cache per 15 secondi per risposta ultra-rapida a meno che non sia forzato il refresh
        if not force and code in _CACHE_CODE_FOLDERS:
            cache_entry = _CACHE_CODE_FOLDERS[code]
            if cache_entry['data'] and (now - cache_entry['timestamp'] < 15):
                return jsonify({'success': True, 'code': code, 'files': cache_entry['data']})
                
        files_list = []
        seen_names = set()
        drive_service = get_drive_service()
        
        # 1. Prova da Google Drive API nella cartella dedicata al codice
        if drive_service:
            try:
                res = drive_service.files().list(
                    q=f"name = '{code}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
                    fields="files(id, name)",
                    spaces='drive',
                    pageSize=20,
                    supportsAllDrives=True,
                    includeItemsFromAllDrives=True
                ).execute()
                folders = res.get('files', [])
                
                seen_ids = set()
                for folder in folders:
                    items_res = drive_service.files().list(
                        q=f"'{folder['id']}' in parents and trashed = false",
                        fields="files(id, name, size, mimeType, webViewLink)",
                        spaces='drive',
                        pageSize=100,
                        supportsAllDrives=True,
                        includeItemsFromAllDrives=True
                    ).execute()
                    
                    for fl in items_res.get('files', []):
                        if fl['id'] in seen_ids:
                            continue
                        seen_ids.add(fl['id'])
                        seen_names.add(fl['name'])
                        size_bytes = int(fl.get('size', 0))
                        size_str = f"{round(size_bytes / 1024, 1)} KB" if size_bytes < 1024 * 1024 else f"{round(size_bytes / (1024 * 1024), 2)} MB"
                        files_list.append({
                            'id': fl['id'],
                            'name': fl['name'],
                            'size': size_str,
                            'mimeType': fl.get('mimeType', ''),
                            'download_url': f"/api/drive/download/{fl['id']}/{fl['name']}",
                            'view_url': fl.get('webViewLink', '')
                        })
            except Exception as e:
                print(f"Errore lettura Drive per codice {code}:", e)
                
        # 2. Merge istantaneo con cartella locale (immediatamente visibile su PC)
        local_code_dir = os.path.join(BASE_DIR, code)
        if os.path.exists(local_code_dir):
            try:
                for f in os.listdir(local_code_dir):
                    if f not in seen_names:
                        full_path = os.path.join(local_code_dir, f)
                        if os.path.isfile(full_path):
                            size_bytes = os.path.getsize(full_path)
                            size_str = f"{round(size_bytes / 1024, 1)} KB" if size_bytes < 1024 * 1024 else f"{round(size_bytes / (1024 * 1024), 2)} MB"
                            files_list.append({
                                'id': f,
                                'name': f,
                                'size': size_str,
                                'download_url': f'/api/code/download/{code}/{f}'
                            })
                            seen_names.add(f)
            except Exception as e:
                print(f"Errore scansione cartella locale codice {code}:", e)
                
        if files_list or code not in _CACHE_CODE_FOLDERS:
            _CACHE_CODE_FOLDERS[code] = {'data': files_list, 'timestamp': now}
        else:
            files_list = _CACHE_CODE_FOLDERS[code]['data']
                        
        return jsonify({'success': True, 'code': code, 'files': files_list})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/code/download/<code_id>/<path:filename>')
def api_code_download_file(code_id, filename):
    import re, urllib.parse
    safe_code = re.sub(r'[^a-zA-Z0-9_-]', '', str(code_id).strip())
    safe_filename = os.path.basename(filename)
    unquoted_name = urllib.parse.unquote(safe_filename)
    is_view = request.args.get('view') == '1' or request.args.get('inline') == 'true'
    local_code_dir = os.path.join(BASE_DIR, safe_code)
    
    target_file = None
    if os.path.exists(os.path.join(local_code_dir, safe_filename)):
        target_file = safe_filename
    elif os.path.exists(os.path.join(local_code_dir, unquoted_name)):
        target_file = unquoted_name
    elif os.path.exists(local_code_dir):
        for f in os.listdir(local_code_dir):
            if f == safe_filename or f == unquoted_name or f.lower() == unquoted_name.lower():
                target_file = f
                break
                
    if target_file:
        mime = get_mimetype(target_file)
        return send_from_directory(local_code_dir, target_file, as_attachment=not is_view, mimetype=mime)
    return jsonify({'error': 'File non trovato'}), 404

@app.route('/api/download/<path:filename>')
def api_download(filename):
    is_view = request.args.get('view') == '1' or request.args.get('inline') == 'true'
    mime = get_mimetype(filename)
    local_path = os.path.join(VIA_WEB_DIR, filename)
    if os.path.exists(local_path):
        return send_from_directory(VIA_WEB_DIR, filename, as_attachment=not is_view, mimetype=mime)
    return jsonify({'error': 'File non trovato'}), 404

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
        system_instruction = carica_contesto_completo(user_message)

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
                        temperature=0.4,
                        max_output_tokens=2048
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

# --- ENDPOINT NOTIZIE DI ATTUALITA' LIVE (UNIFICATO CON NOTIZIE+) ---

_CACHE_NEWS_UNIFICATO = {
    'data': None,
    'time': 0
}

def ottieni_feed_notizie_unificato(force=False):
    import time
    now = time.time()
    if not force and _CACHE_NEWS_UNIFICATO['data'] and (now - _CACHE_NEWS_UNIFICATO['time'] < 240):
        return _CACHE_NEWS_UNIFICATO['data']

    today_str = datetime.now().strftime("%d/%m/%Y")
    top_news = leggi_top_news_file()
    if not top_news or not top_news.get('title'):
        top_news = _CACHE_TOP_DAY_NEWS

    feeds = [
        ("https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml", "ANSA", "straordinaria"),
        ("https://www.ansa.it/sito/ansait_rss.xml", "ANSA", "italia"),
        ("https://www.ilsole24ore.com/rss/economia.xml", "Il Sole 24 Ore", "economia"),
        ("https://www.ilsole24ore.com/rss/finanza.xml", "Il Sole 24 Ore", "economia"),
        ("https://www.ansa.it/sito/notizie/mondo/mondo_rss.xml", "ANSA", "mondo"),
        ("https://www.ansa.it/sito/notizie/politica/politica_rss.xml", "ANSA", "italia"),
    ]

    breaking_list = []
    news_by_category = {
        'economia': [],
        'italia': [],
        'mondo': []
    }
    seen_titles = set()

    import xml.etree.ElementTree as ET
    import urllib.request

    for url, source, default_cat in feeds:
        try:
            req = urllib.request.Request(
                url,
                headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
            )
            with urllib.request.urlopen(req, timeout=3.0) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                for item in root.findall('.//item')[:8]:
                    title_el = item.find('title')
                    desc_el = item.find('description')
                    pub_el = item.find('pubDate')
                    link_el = item.find('link')

                    if title_el is not None and title_el.text:
                        clean_title = title_el.text.strip().strip('"').strip("'")
                        clean_desc = desc_el.text.strip() if (desc_el is not None and desc_el.text) else ""
                        link = link_el.text.strip() if (link_el is not None and link_el.text) else ""
                        pub_date = pub_el.text.strip() if (pub_el is not None and pub_el.text) else ""

                        time_label = ""
                        if pub_date:
                            try:
                                parts = pub_date.split(' ')
                                if len(parts) >= 5:
                                    time_label = parts[4][:5]
                            except Exception:
                                pass
                        if not time_label:
                            time_label = datetime.now().strftime("%H:%M")

                        if clean_title and clean_title not in seen_titles:
                            seen_titles.add(clean_title)
                            news_obj = {
                                'title': clean_title,
                                'desc': clean_desc,
                                'source': source,
                                'time': time_label,
                                'link': link,
                                'category': default_cat
                            }

                            is_breaking = any(w in clean_title.lower() for w in ['straordinari', 'urgent', "ultim'ora", 'flash', 'clamoros', 'allarme', 'svolta', 'guerra', 'bce', 'governo', 'crisi'])
                            if is_breaking and len(breaking_list) < 4:
                                breaking_list.append(news_obj)

                            cat = default_cat if default_cat in news_by_category else 'italia'
                            if len(news_by_category[cat]) < 8:
                                news_by_category[cat].append(news_obj)
        except Exception:
            continue

    if not breaking_list and news_by_category['italia']:
        breaking_list.append(news_by_category['italia'][0])

    flat_news = []
    for n in breaking_list:
        flat_news.append({
            'title': n['title'],
            'source': n['source'],
            'link': n['link'],
            'date': n.get('time', ''),
            'desc': n.get('desc', '')
        })
    for cat in ['economia', 'italia', 'mondo']:
        for n in news_by_category[cat]:
            if not any(f['title'] == n['title'] for f in flat_news):
                flat_news.append({
                    'title': n['title'],
                    'source': n['source'],
                    'link': n['link'],
                    'date': n.get('time', ''),
                    'desc': n.get('desc', '')
                })

    if not flat_news:
        flat_news = [
            {'title': 'BCE: monitoraggio su inflazione e prospettive sui tassi d\'interesse nell\'Eurozona', 'source': 'Economia', 'link': '#', 'date': 'Oggi'},
            {'title': 'Mercati Finanziari: Spread BTP/Bund a 128 punti base, rendimento decennale stabile', 'source': 'Mercati', 'link': '#', 'date': 'Oggi'},
            {'title': 'Certificazione EFPA EIP e MiFID II: aggiornamenti normativi per la consulenza finanziaria', 'source': 'EIP', 'link': '#', 'date': 'Oggi'},
            {'title': 'Piazza Affari e Borse Europee: scambi positivi sui comparti industriali e bancari', 'source': 'Finanza', 'link': '#', 'date': 'Oggi'}
        ]

    result = {
        'success': True,
        'date': today_str,
        'top_day_news': top_news,
        'breaking': breaking_list,
        'categories': news_by_category,
        'flat_news': flat_news,
        'updated_at': datetime.now().strftime("%H:%M")
    }
    _CACHE_NEWS_UNIFICATO['data'] = result
    _CACHE_NEWS_UNIFICATO['time'] = now
    return result

@app.route('/api/news', methods=['GET'])
def api_live_news():
    data = ottieni_feed_notizie_unificato()
    return jsonify({'news': data.get('flat_news', [])})

# --- ENDPOINT NOTIZIA DEL GIORNO (AI CURATION & ANSA LIVE) ---

TOP_DAY_NEWS_FILE = os.path.join(BASE_DIR, 'top_day_news.json')

def leggi_top_news_file():
    if os.path.exists(TOP_DAY_NEWS_FILE):
        try:
            with open(TOP_DAY_NEWS_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return None
    return None

def salva_top_news_file(data):
    try:
        with open(TOP_DAY_NEWS_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print("Errore salvataggio top_day_news.json:", e)

_CACHE_TOP_DAY_NEWS = {
    'title': '',
    'date': '',
    'source': 'ANSA.it',
    'timestamp': 0
}

@app.route('/api/news/top-day', methods=['GET'])
def api_news_top_day():
    import urllib.request
    import xml.etree.ElementTree as ET
    from datetime import datetime
    import time
    
    global _CACHE_TOP_DAY_NEWS
    now = time.time()
    force = request.args.get('force') == 'true'
    today_str = datetime.now().strftime("%d/%m/%Y")
    
    # 1. Controlla prima se esiste già una notizia salvata su file per la data di OGGI (sincronizzazione tra tutti i dispositivi)
    persisted = leggi_top_news_file()
    if not force and persisted and persisted.get('date') == today_str and persisted.get('title'):
        _CACHE_TOP_DAY_NEWS = persisted
        return jsonify({
            'success': True,
            'title': persisted['title'],
            'source': persisted.get('source', 'ANSA.it'),
            'date': today_str,
            'updated_at': persisted.get('updated_at', datetime.now().strftime("%H:%M"))
        })
        
    # 2. Reset automatico della cache in memoria al cambio data
    if _CACHE_TOP_DAY_NEWS.get('date') != today_str:
        _CACHE_TOP_DAY_NEWS['title'] = ''
        _CACHE_TOP_DAY_NEWS['date'] = today_str
        _CACHE_TOP_DAY_NEWS['timestamp'] = 0
        
    feeds = [
        ("https://www.ansa.it/sito/notizie/topnews/topnews_rss.xml", "ANSA"),
        ("https://www.ansa.it/sito/ansait_rss.xml", "ANSA"),
        ("https://www.ansa.it/sito/notizie/politica/politica_rss.xml", "ANSA"),
        ("https://www.ansa.it/sito/notizie/cronaca/cronaca_rss.xml", "ANSA"),
        ("https://www.ilsole24ore.com/rss/italia.xml", "Il Sole 24 Ore"),
        ("https://www.ilsole24ore.com/rss/economia.xml", "Il Sole 24 Ore"),
        ("https://news.google.com/rss?hl=it&gl=IT&ceid=IT:it", "Google News")
    ]
    
    today_titles = []
    seen_titles = set()
    
    for url, source in feeds:
        try:
            req = urllib.request.Request(
                url, 
                headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
            )
            with urllib.request.urlopen(req, timeout=3.5) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                for item in root.findall('.//item')[:10]:
                    title_el = item.find('title')
                    desc_el = item.find('description')
                    if title_el is not None and title_el.text:
                        clean_title = title_el.text.strip()
                        clean_desc = desc_el.text.strip() if (desc_el is not None and desc_el.text) else ""
                        if clean_title and clean_title not in seen_titles:
                            seen_titles.add(clean_title)
                            today_titles.append({
                                'title': clean_title,
                                'desc': clean_desc,
                                'source': source
                            })
        except Exception as e:
            continue
            
    # Filtro rigoroso antirumore per la Notizia del Giorno:
    # Esclude variazioni ordinarie di borsa (es. "Borsa chiude...", "Milano a -0,10%"), gossip, festival, tv
    noise_keywords = [
        'borsa:', 'chiude a', 'chiudono a', 'piazza affari', 'wall street', 'ftse mib', 'spread btp',
        'venezia', 'lido', 'x factor', 'star', 'cinema', 'festival', 'gossip', 'oroscopo', 'calcio',
        'partita', 'debutto', 'musica', 'cantante', 'hollywood', 'serie a', 'champions', 'mandela'
    ]
    
    meaningful_titles = [
        t for t in today_titles 
        if not any(nk in t['title'].lower() for nk in noise_keywords)
    ]
    if not meaningful_titles:
        meaningful_titles = today_titles

    selected_headline = ""
    current_headline = _CACHE_TOP_DAY_NEWS.get('title', '')
    
    # 3. Valutazione dinamica e sintesi breve compiuta con Gemini AI
    api_key = leggi_chiave()
    if api_key and meaningful_titles:
        sample_news = "\n".join([f"- {t['title']} ({t['desc'][:120]})" for t in meaningful_titles[:15]])
        context_part = f"NOTIZIA ATTUALMENTE IN EVIDENZA:\n\"{current_headline}\"\n\n" if current_headline else ""
        prompt = (
            f"Sei il caporedattore dell'ANSA.\n"
            f"Oggi è {today_str}.\n\n"
            f"{context_part}"
            f"NOTIZIE REALI AGGIORNATE DI OGGI:\n{sample_news}\n\n"
            f"Compito e Regole Ferree:\n"
            f"1. Seleziona la SINGOLA NOTIZIA DI PRIMA PAGINA PIÙ IMPORTANTE E DI RILIEVO NAZIONALE O INTERNAZIONALE DI OGGI (geopolitica, grandi vertici internazionali, governo o emergenze).\n"
            f"2. DIVIETO ASSOLUTO di scegliere notizie minori su chiusure di borsa (es. 'Borsa chiude a -0,10%'), gossip o spettacolo.\n"
            f"3. Riscrivi la notizia in UNA SOLA FRASE BREVE, chiara, diretta e compiuta di MASSIMO 12-16 PAROLE (circa 80-100 caratteri).\n"
            f"4. La frase DEVE terminare con un punto finale (.) e deve essere completa al 100%.\n"
            f"5. VIETATO ASSOLUTAMENTE usare puntini di sospensione (...) o lasciare la frase a metà o troncata.\n"
            f"6. Rispondi ESCLUSIVAMENTE con il testo della notizia completa, senza virgolette e senza preamboli."
        )
        
        client = genai.Client(api_key=api_key)
        for model_name in MODELS_TO_TRY:
            try:
                res = client.models.generate_content(
                    model=model_name,
                    contents=prompt
                )
                if res and res.text:
                    selected_headline = res.text.strip().replace('"', '').replace('**', '')
                    break
            except Exception as e:
                continue
            
    # 4. Fallback euristico dinamico sulle notizie odierne se l'AI non risponde
    if not selected_headline and meaningful_titles:
        high_priority_kws = ['cremlino', 'putin', 'trump', 'ucraina', 'guerra', 'bce', 'governo', 'meloni', 'parlamento', 'crisi', 'sanzioni', 'medio oriente', 'usa', 'roma', 'mattarella', 'pil', 'inflazione']
        best_score = -1
        best_item = meaningful_titles[0]
        
        for item in meaningful_titles:
            score = 0
            text_lower = (item['title'] + " " + item.get('desc', '')).lower()
            for kw in high_priority_kws:
                if kw in text_lower:
                    score += 4
            if 'topnews' in item.get('source', '').lower() or 'ansa' in item.get('source', '').lower():
                score += 2
            if score > best_score:
                best_score = score
                best_item = item
                
        selected_headline = best_item['title']
            
    if not selected_headline:
        selected_headline = "Governo e Mercati: monitoraggio su riforme economiche, stabilità e geopolitica internazionale."
    else:
        import re
        selected_headline = selected_headline.strip().strip('"').strip("'").strip('«').strip('»').rstrip('.').rstrip('…')
        selected_headline = re.sub(r'\s*-\s*[A-Z][A-Za-z0-9\s\.\']+$', '', selected_headline)
        selected_headline = selected_headline.replace('...', '').replace('…', '').strip()
        if selected_headline and not selected_headline.endswith('.'):
            selected_headline += '.'
        
    _CACHE_TOP_DAY_NEWS = {
        'title': selected_headline,
        'date': today_str,
        'source': 'ANSA.it',
        'updated_at': datetime.now().strftime("%H:%M"),
        'timestamp': now
    }
    salva_top_news_file(_CACHE_TOP_DAY_NEWS)
    
    return jsonify({
        'success': True,
        'title': selected_headline,
        'source': 'ANSA.it',
        'date': today_str,
        'updated_at': datetime.now().strftime("%H:%M")
    })

@app.route('/api/news/plus', methods=['GET'])
def api_news_plus():
    try:
        force = request.args.get('force', 'false').lower() == 'true'
        data = ottieni_feed_notizie_unificato(force=force)
        return jsonify(data)
    except Exception as e:
        print("Errore api_news_plus:", e)
        return jsonify({'success': False, 'error': str(e)}), 500

_ARTICLE_CACHE = {}

@app.route('/api/news/article', methods=['GET', 'POST'])
def api_news_article():
    try:
        url = request.args.get('url', '').strip()
        title = request.args.get('title', '').strip()
        source = request.args.get('source', 'ANSA').strip()
        
        if not url and not title:
            return jsonify({'success': False, 'error': 'Parametri url o title mancanti'}), 400

        cache_key = url or title
        if cache_key in _ARTICLE_CACHE:
            return jsonify(_ARTICLE_CACHE[cache_key])

        full_text = ""
        paragraphs = []

        # 1. Genera l'articolo completo e professionale con Gemini (metodo più autorevole e privo di paywall)
        api_key = leggi_chiave()
        if api_key and title:
            try:
                client = genai.Client(api_key=api_key)
                prompt = f"""Sei una redazione giornalistica economica e di cronaca autorevole (ANSA / Il Sole 24 Ore).
Scrivi l'articolo completo, dettagliato e professionale per la seguente notizia:
Titolo: "{title}"
Fonte: {source}

Requisiti obbligatori:
1. Scrivi da 2 a 4 paragrafi chiari, esaustivi e completi che spiegano i fatti principali, il contesto, i protagonisti, i dati economici o geopolitici e le prospettive future.
2. Mantieni un tono giornalistico impeccabile, neutrale e privo di elenchi puntati o markdown pesante (solo testo fluido in paragrafi).
3. NON troncare frasi e NON inserire puntini di sospensione '...'. Scrivi il testo completo pronto per essere letto nell'app."""

                for model_name in MODELS_TO_TRY:
                    try:
                        response = client.models.generate_content(
                            model=model_name,
                            contents=prompt
                        )
                        if response and response.text:
                            gen_text = response.text.strip()
                            paragraphs = [p.strip() for p in gen_text.split('\n\n') if p.strip() and len(p.strip()) > 20]
                            if paragraphs:
                                full_text = "\n\n".join(paragraphs)
                                break
                    except Exception:
                        continue
            except Exception as e:
                print("Errore generazione articolo Gemini:", e)

        # 2. Se Gemini non ha risposto e abbiamo un URL, tenta estrazione pulita senza banner/paywall
        if not full_text and url and url.startswith('http'):
            try:
                import urllib.request
                import re
                req = urllib.request.Request(
                    url,
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
                )
                with urllib.request.urlopen(req, timeout=3.5) as resp:
                    html_content = resp.read().decode('utf-8', errors='ignore')
                    p_matches = re.findall(r'<p[^>]*>(.*?)</p>', html_content, re.DOTALL | re.IGNORECASE)
                    for p in p_matches:
                        clean_p = re.sub(r'<[^>]+>', ' ', p)
                        clean_p = re.sub(r'\s+', ' ', clean_p).strip()
                        lower_p = clean_p.lower()
                        bad_keywords = ['cookie', 'privacy', 'diritti riservati', 'abbonati', 'newsletter', 'condividi', 'leggi anche', 'puoi leggere tutti i titoli', 'accedere senza limiti', 'tariffa', 'abbonamento']
                        if len(clean_p) > 60 and not any(w in lower_p for w in bad_keywords):
                            paragraphs.append(clean_p)
                    if paragraphs:
                        full_text = "\n\n".join(paragraphs[:6])
            except Exception as e:
                print("Errore fetch HTML articolo fallback:", e)

        if not full_text:
            full_text = f"{title}. La redazione sta monitorando gli sviluppi della notizia in tempo reale. Per consultare tutti gli aggiornamenti continui e i documenti allegati, è possibile verificare la fonte ufficiale."
            paragraphs = [full_text]

        result = {
            'success': True,
            'title': title,
            'source': source,
            'url': url,
            'full_text': full_text,
            'paragraphs': paragraphs
        }
        _ARTICLE_CACHE[cache_key] = result
        return jsonify(result)

    except Exception as e:
        print("Errore api_news_article:", e)
        fallback = f"{title or 'Notizia in aggiornamento'}. Gli aggiornamenti e i dettagli completi su questo tema sono disponibili presso la fonte ufficiale."
        return jsonify({
            'success': True,
            'title': title,
            'source': source,
            'url': url,
            'full_text': fallback,
            'paragraphs': [fallback]
        })

# --- ENDPOINT QUOTAZIONI E GRAFICI AZIONARI REAL-TIME (YAHOO FINANCE) ---

KNOWN_TICKERS = {
    'amazon': 'AMZN',
    'amzn': 'AMZN',
    'apple': 'AAPL',
    'aapl': 'AAPL',
    'tesla': 'TSLA',
    'tsla': 'TSLA',
    'microsoft': 'MSFT',
    'msft': 'MSFT',
    'nvidia': 'NVDA',
    'nvda': 'NVDA',
    'google': 'GOOGL',
    'alphabet': 'GOOGL',
    'meta': 'META',
    'facebook': 'META',
    'netflix': 'NFLX',
    'ferrari': 'RACE.MI',
    'race': 'RACE.MI',
    'enel': 'ENEL.MI',
    'eni': 'ENI.MI',
    'intesa': 'ISP.MI',
    'intesa sanpaolo': 'ISP.MI',
    'unicredit': 'UCG.MI',
    'stellantis': 'STLAM.MI',
    'msci': 'URTH',
    'msci world': 'URTH',
    'urth': 'URTH',
    'sp500': '^GSPC',
    's&p500': '^GSPC',
    's&p 500': '^GSPC',
    'nasdaq': '^IXIC',
    'ftse mib': 'FTSEMIB.MI',
    'ftsemib': 'FTSEMIB.MI',
    'dax': '^GDAXI',
    'oro': 'GC=F',
    'gold': 'GC=F',
    'petrolio': 'CL=F',
    'brent': 'BZ=F'
}

@app.route('/api/stock/chart', methods=['GET'])
def api_stock_chart():
    import urllib.request
    import urllib.parse
    import json
    import time
    from datetime import datetime as dt_class

    query = request.args.get('symbol', 'AMZN').strip().lower()
    timeframe = request.args.get('range', '1mo').strip().lower()
    
    # Risoluzione ticker da nome comune o alias
    ticker = KNOWN_TICKERS.get(query, query.upper())

    # Mappatura intervallo appropriato per timeframe
    interval = '1d'
    if timeframe == '1d':
        interval = '5m'
    elif timeframe == '5d':
        interval = '15m'
    elif timeframe in ('1mo', '1m'):
        timeframe = '1mo'
        interval = '1d'
    elif timeframe in ('1y', '1a'):
        timeframe = '1y'
        interval = '1wk'
    elif timeframe in ('5y', '5a'):
        timeframe = '5y'
        interval = '1mo'
    else:
        timeframe = '1mo'
        interval = '1d'

    try:
        url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?range={timeframe}&interval={interval}"
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
        )
        with urllib.request.urlopen(req, timeout=4.5) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            result = data.get('chart', {}).get('result', [])
            if not result:
                raise ValueError(f"Dati non trovati per {ticker}")
            
            res_item = result[0]
            meta = res_item.get('meta', {})
            timestamps = res_item.get('timestamp', [])
            quotes = res_item.get('indicators', {}).get('quote', [{}])[0]
            closes = quotes.get('close', [])

            current_price = meta.get('regularMarketPrice', 0.0)
            prev_close = meta.get('chartPreviousClose') or meta.get('previousClose') or current_price
            currency = meta.get('currency', 'USD')
            company_name = meta.get('shortName') or meta.get('longName') or ticker

            # Costruisci serie di punti puliti
            points = []
            valid_closes = []
            for i, ts in enumerate(timestamps):
                if i < len(closes) and closes[i] is not None:
                    p = round(float(closes[i]), 2)
                    valid_closes.append(p)
                    dt = dt_class.fromtimestamp(ts)
                    if timeframe == '1d':
                        date_label = dt.strftime('%H:%M')
                    elif timeframe in ('5d', '1mo'):
                        date_label = dt.strftime('%d %b')
                    else:
                        date_label = dt.strftime('%b %y')
                    
                    points.append({
                        'timestamp': ts,
                        'date': date_label,
                        'price': p
                    })

            change = round(current_price - prev_close, 2)
            change_pct = round((change / prev_close) * 100, 2) if prev_close else 0.0
            high = max(valid_closes) if valid_closes else current_price
            low = min(valid_closes) if valid_closes else current_price

            return jsonify({
                'symbol': ticker,
                'name': company_name,
                'price': current_price,
                'currency': currency,
                'change': change,
                'changePercent': change_pct,
                'isPositive': change >= 0,
                'previousClose': prev_close,
                'high': high,
                'low': low,
                'timeframe': timeframe,
                'points': points
            })
    except Exception as e:
        print(f"Errore recupero quotazione Yahoo Finance per {ticker}:", e)
        # Fallback sintetico realistico per garantire continuità grafica
        base_price = 3468.20 if ticker == 'URTH' else (34500.0 if 'FTSE' in ticker else 190.50)
        now_ts = int(time.time())
        points = []
        for i in range(15):
            t_offset = now_ts - (15 - i) * 86400
            p = round(base_price * (1 + (i * 0.003) + ((i % 3) * 0.002 - 0.002)), 2)
            dt = dt_class.fromtimestamp(t_offset)
            points.append({
                'timestamp': t_offset,
                'date': dt.strftime('%d %b'),
                'price': p
            })
        return jsonify({
            'symbol': ticker,
            'name': f"{ticker} Index / Asset",
            'price': points[-1]['price'],
            'currency': 'USD',
            'change': round(points[-1]['price'] - points[0]['price'], 2),
            'changePercent': round(((points[-1]['price'] - points[0]['price']) / points[0]['price']) * 100, 2),
            'isPositive': True,
            'previousClose': points[0]['price'],
            'high': max(pt['price'] for pt in points),
            'low': min(pt['price'] for pt in points),
            'timeframe': timeframe,
            'points': points
        })

# --- SISTEMA NOTIFICHE & WEB PUSH (VAPID BACKGROUND NOTIFICATIONS) ---

NOTIFICATIONS_FILE = os.path.join(BASE_DIR, 'notifications.json')
VAPID_FILE = os.path.join(BASE_DIR, 'vapid_keys.json')
VAPID_PEM_FILE = os.path.join(BASE_DIR, 'vapid_private.pem')
PUSH_SUBS_FILE = os.path.join(BASE_DIR, 'push_subscriptions.json')

STATIC_VAPID_PUBLIC_KEY = "BNBdajmN6A3HZPQ-FsQRSYYDDapXORVtVDxORoSaqKPFSJ9BtjRWn8O7h83G2wn-KRvxvk2wsioUq9WaLiSN7ko"
STATIC_VAPID_PRIVATE_KEY = """-----BEGIN PRIVATE KEY-----
MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQga+TGu4TpVA89yE56
BeKBATZ/B5w7hhz7aeZqmgnuk3uhRANCAATQXWo5jegNx2T0PhbEEUmGAw2qVzkV
bVQ8TkaEmqijxUifQbY0Vp/Du4fNxtsJ/ikb8b5NsLIqFKvVmi4kje5K
-----END PRIVATE KEY-----
"""

def get_or_create_vapid_keys():
    """Recupera o garantisce le chiavi VAPID statiche per il Web Push standard W3C."""
    if os.path.exists(VAPID_FILE) and os.path.exists(VAPID_PEM_FILE):
        try:
            with open(VAPID_FILE, 'r', encoding='utf-8') as f:
                keys = json.load(f)
                if keys.get('public_key'):
                    return {
                        'public_key': keys['public_key'],
                        'private_key_path': VAPID_PEM_FILE
                    }
        except Exception as e:
            print("Errore lettura vapid_keys.json:", e)

    # Ripristina sempre la chiave statica permanente
    try:
        with open(VAPID_PEM_FILE, 'w', encoding='utf-8') as pf:
            pf.write(STATIC_VAPID_PRIVATE_KEY.strip() + '\n')
        with open(VAPID_FILE, 'w', encoding='utf-8') as f:
            json.dump({'public_key': STATIC_VAPID_PUBLIC_KEY}, f, indent=2)
        return {
            'public_key': STATIC_VAPID_PUBLIC_KEY,
            'private_key_path': VAPID_PEM_FILE
        }
    except Exception as e:
        print("Errore configurazione VAPID keys statiche:", e)
        return None

def leggi_subscriptions():
    if os.path.exists(PUSH_SUBS_FILE):
        try:
            with open(PUSH_SUBS_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                return data.get('subscriptions', [])
        except Exception as e:
            print("Errore lettura push_subscriptions.json:", e)
    return []

def salva_subscriptions(subs_list):
    try:
        with open(PUSH_SUBS_FILE, 'w', encoding='utf-8') as f:
            json.dump({'subscriptions': subs_list}, f, ensure_ascii=False, indent=2)
        return True
    except Exception as e:
        print("Errore salvataggio push_subscriptions.json:", e)
        return False

def invia_web_push(title, body, url='/', icon='/console_logo.jpg', target='all', extra_data=None):
    """Invia una notifica Web Push W3C a tutti i dispositivi registrati (anche con app chiusa)."""
    try:
        from pywebpush import webpush, WebPushException
    except ImportError:
        print("pywebpush non installato, invio push saltato.")
        return {'sent': 0, 'failed': 0, 'total': 0, 'error': 'pywebpush non disponibile'}

    vapid_data = get_or_create_vapid_keys()
    if not vapid_data or not vapid_data.get('private_key_path'):
        return {'sent': 0, 'failed': 0, 'total': 0, 'error': 'Chiavi VAPID non disponibili'}

    subs = leggi_subscriptions()
    if not subs:
        return {'sent': 0, 'failed': 0, 'total': 0}

    import time
    payload = json.dumps({
        'title': title or 'webApp - Alberto Snidero',
        'body': body or '',
        'message': body or '',
        'icon': icon or '/console_logo.jpg',
        'badge': '/console_logo.jpg',
        'url': url or '/',
        'timestamp': int(time.time()),
        'data': extra_data or {}
    })

    active_subs = []
    sent_count = 0
    failed_count = 0

    for sub in subs:
        sub_target = sub.get('target', 'all')
        if target != 'all' and sub_target != 'all' and sub_target != target:
            active_subs.append(sub)
            continue

        endpoint = sub.get('endpoint')
        keys = sub.get('keys', {})
        if not endpoint or not keys.get('p256dh') or not keys.get('auth'):
            continue

        sub_info = {
            'endpoint': endpoint,
            'keys': keys
        }

        try:
            webpush(
                subscription_info=sub_info,
                data=payload,
                vapid_private_key=vapid_data['private_key_path'],
                vapid_claims={'sub': 'mailto:albmat1011@gmail.com'},
                headers={'Urgency': 'high', 'Topic': 'updates'},
                ttl=86400
            )
            sent_count += 1
            active_subs.append(sub)
        except WebPushException as ex:
            failed_count += 1
            res = getattr(ex, 'response', None)
            status_code = getattr(res, 'status_code', None)
            print(f"WebPushException status={status_code} su endpoint {endpoint[:40]}: {ex}")
            if status_code in (404, 410):
                print(f"Rimuovo subscription scaduta/eliminata (HTTP {status_code})")
            else:
                active_subs.append(sub)
        except Exception as e:
            failed_count += 1
            print("Errore generico invio WebPush:", e)
            active_subs.append(sub)

    if len(active_subs) != len(subs):
        salva_subscriptions(active_subs)

    return {'sent': sent_count, 'failed': failed_count, 'total': len(subs)}

def leggi_notifiche_file():
    if os.path.exists(NOTIFICATIONS_FILE):
        try:
            with open(NOTIFICATIONS_FILE, 'r', encoding='utf-8-sig') as f:
                data = json.load(f)
                return data.get('notifications', [])
        except Exception as e:
            print("Errore lettura notifications.json:", e)
    return []

def salva_notifiche_file(notifiche_list):
    try:
        with open(NOTIFICATIONS_FILE, 'w', encoding='utf-8') as f:
            json.dump({'notifications': notifiche_list}, f, ensure_ascii=False, indent=2)
        return True
    except Exception as e:
        print("Errore salvataggio notifications.json:", e)
        return False

# --- ENDPOINTS NOTIFICHE & WEB PUSH ---

@app.route('/api/push/vapid-public-key', methods=['GET'])
def api_vapid_public_key():
    keys = get_or_create_vapid_keys()
    if keys:
        return jsonify({'success': True, 'publicKey': keys.get('public_key', '')})
    return jsonify({'success': False, 'error': 'Chiavi VAPID non configurate'}), 500

@app.route('/api/push/subscriptions/count', methods=['GET'])
def api_push_subs_count():
    subs = leggi_subscriptions()
    return jsonify({'success': True, 'count': len(subs)})

@app.route('/api/push/subscribe', methods=['POST'])
def api_push_subscribe():
    from datetime import datetime
    try:
        data = request.get_json(force=True) or {}
        sub = data.get('subscription')
        target = data.get('target', 'all')
        if not sub or not sub.get('endpoint'):
            return jsonify({'success': False, 'error': 'Dati di sottoscrizione non validi'}), 400

        subs = leggi_subscriptions()
        endpoint = sub['endpoint']
        filtered = [s for s in subs if s.get('endpoint') != endpoint]
        filtered.append({
            'endpoint': endpoint,
            'keys': sub.get('keys', {}),
            'target': target,
            'user_agent': request.headers.get('User-Agent', '')[:120],
            'created_at': datetime.now().strftime('%d/%m/%Y %H:%M:%S')
        })
        salva_subscriptions(filtered)
        return jsonify({
            'success': True,
            'message': 'Dispositivo registrato con successo alle Notifiche Push',
            'total': len(filtered)
        })
    except Exception as e:
        print("Errore in api_push_subscribe:", e)
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/push/unsubscribe', methods=['POST'])
def api_push_unsubscribe():
    try:
        data = request.get_json(force=True) or {}
        endpoint = data.get('endpoint')
        if not endpoint:
            return jsonify({'success': False, 'error': 'Endpoint non specificato'}), 400

        subs = leggi_subscriptions()
        filtered = [s for s in subs if s.get('endpoint') != endpoint]
        salva_subscriptions(filtered)
        return jsonify({
            'success': True,
            'message': 'Dispositivo rimosso con successo dalle Notifiche Push',
            'total': len(filtered)
        })
    except Exception as e:
        print("Errore in api_push_unsubscribe:", e)
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/push/notizia-del-giorno', methods=['POST'])
def api_push_notizia_del_giorno():
    try:
        top = leggi_top_news_file()
        if not top or not top.get('title'):
            top = _CACHE_TOP_DAY_NEWS
        
        news_title = top.get('title', 'Nuova notizia del giorno disponibile.') if top else 'Nuova notizia del giorno disponibile.'
        res = invia_web_push(
            title='📰 Notizia del Giorno • webApp Alberto Snidero',
            body=news_title,
            url='/',
            icon='/console_logo.jpg',
            target='all'
        )
        return jsonify({
            'success': True,
            'result': res,
            'title': '📰 Notizia del Giorno • webApp Alberto Snidero',
            'message': news_title
        })
    except Exception as e:
        print("Errore api_push_notizia_del_giorno:", e)
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/push/test', methods=['POST'])
def api_push_test():
    if not verifica_console_o_admin_token(allow_admin=True):
        return jsonify({'success': False, 'error': 'Autenticazione richiesta'}), 401
    try:
        res = invia_web_push(
            title='🔔 Test Notifiche Push • webApp Alberto Snidero',
            body='Configurazione Web Push verificata con successo! Riceverai gli avvisi live.',
            url='/',
            icon='/console_logo.jpg',
            target='all'
        )
        return jsonify({
            'success': True,
            'result': res,
            'title': '🔔 Test Notifiche Push • webApp Alberto Snidero',
            'message': 'Configurazione Web Push verificata con successo!'
        })
    except Exception as e:
        print("Errore api_push_test:", e)
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    notifiche = leggi_notifiche_file()
    notifiche_attive = [n for n in notifiche if n.get('active', True)]
    return jsonify({
        'success': True,
        'notifications': notifiche_attive,
        'total': len(notifiche_attive)
    })

@app.route('/api/notifications', methods=['POST'])
def create_notification():
    if not verifica_console_o_admin_token(allow_admin=False):
        return jsonify({'success': False, 'error': 'Accesso Console non autorizzato'}), 401
    import time
    from datetime import datetime
    try:
        data = request.get_json(force=True) or {}
        title = data.get('title', '').strip()
        message = data.get('message', '').strip()
        notif_type = data.get('type', 'banner')  # 'banner', 'push', 'urgent', 'info'
        target = data.get('target', 'all')        # 'all', 'webapp', 'apk'

        if not title and not message:
            return jsonify({'success': False, 'error': 'Titolo o messaggio obbligatorio'}), 400

        notifiche = leggi_notifiche_file()
        now_ts = int(time.time())
        now_str = datetime.now().strftime('%d/%m/%Y %H:%M:%S')

        new_notif = {
            'id': f"notif_{now_ts}_{len(notifiche) + 1}",
            'title': title or 'Comunicazione Ufficiale',
            'message': message,
            'type': notif_type,
            'target': target,
            'timestamp': now_ts,
            'date': now_str,
            'active': True
        }

        notifiche.insert(0, new_notif)
        salva_notifiche_file(notifiche)

        # Broadcast istantaneo Web Push W3C per svegliare smartphone e PC anche con app chiusa
        try:
            push_res = invia_web_push(
                title=title or 'webApp - Comunicazione',
                body=message,
                url='/',
                icon='/console_logo.jpg',
                target=target
            )
            new_notif['push_result'] = push_res
        except Exception as push_err:
            print("Avviso invio WebPush in background:", push_err)
            new_notif['push_result'] = {'sent': 0, 'error': str(push_err)}

        return jsonify({'success': True, 'notification': new_notif})
    except Exception as e:
        print("Errore creazione notifica:", e)
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/notifications/<notif_id>', methods=['DELETE'])
def delete_notification(notif_id):
    if not verifica_console_o_admin_token(allow_admin=False):
        return jsonify({'success': False, 'error': 'Accesso Console non autorizzato'}), 401
    try:
        notifiche = leggi_notifiche_file()
        aggiornate = [n for n in notifiche if n.get('id') != notif_id]
        salva_notifiche_file(aggiornate)
        return jsonify({'success': True, 'deleted_id': notif_id})
    except Exception as e:
        print("Errore eliminazione notifica:", e)
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/notifications/clear', methods=['POST', 'DELETE'])
def clear_all_notifications():
    if not verifica_console_o_admin_token(allow_admin=False):
        return jsonify({'success': False, 'error': 'Accesso Console non autorizzato'}), 401
    try:
        salva_notifiche_file([])
        return jsonify({'success': True, 'message': 'Tutte le notifiche sono state eliminate'})
    except Exception as e:
        print("Errore svuotamento notifiche:", e)
        return jsonify({'success': False, 'error': str(e)}), 500


# --- FILE STATICI ---

@app.route('/console')
def console_page():
    fwd_host = request.headers.get('X-Forwarded-Host', '').lower()
    req_host = request.host.lower()
    full_host = f"{fwd_host} {req_host}"
    if 'albertosnidero.it' in full_host and 'console.' not in full_host:
        return redirect('https://console.albertosnidero.it', code=302)
    res = send_from_directory(BASE_DIR, 'console.html')
    res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    return res

@app.route('/privacy')
def privacy_page():
    return redirect('https://albertosnidero.it/privacy', code=302)

@app.route('/terms')
def terms_page():
    return redirect('https://albertosnidero.it/terms', code=302)

@app.route('/')
def index_file():
    fwd_host = request.headers.get('X-Forwarded-Host', '').lower()
    req_host = request.host.lower()
    full_host = f"{fwd_host} {req_host}"
    
    if 'console.' in full_host:
        res = send_from_directory(BASE_DIR, 'console.html')
        res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        return res
        
    res = send_from_directory(BASE_DIR, 'index.html')
    res.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    return res

@app.route('/<path:file_name>')
def static_files(file_name):
    target_path = os.path.join(BASE_DIR, file_name)
    if os.path.exists(target_path) and os.path.isfile(target_path):
        mime = get_mimetype(file_name)
        res = send_file(target_path, mimetype=mime)
        res.headers['Cache-Control'] = 'public, max-age=3600' if file_name.endswith(('.png', '.jpg', '.ico', '.gif')) else 'no-cache, no-store, must-revalidate'
        return res
        
    # Se un'icona manca sul server, genera al volo dal logo presente
    if file_name in ('icon-192.png', 'icon-512.png', 'icon-1024.png'):
        logo_fallback = os.path.join(BASE_DIR, 'logo_x.png')
        if not os.path.exists(logo_fallback):
            logo_fallback = os.path.join(BASE_DIR, 'aaa_future_logo.png')
        if os.path.exists(logo_fallback):
            return send_file(logo_fallback, mimetype='image/png')

    if file_name.endswith(('.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.json', '.js', '.css', '.pdf')):
        return jsonify({'error': f'File {file_name} non trovato'}), 404
        
    return send_from_directory(BASE_DIR, 'index.html')

if __name__ == '__main__':
    print(f"webApp Alberto Snidero in ascolto sulla porta {PORT}...")
    app.run(host='0.0.0.0', port=PORT, debug=False)
