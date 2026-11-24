import os
import sys
import webbrowser

# Forza l'output UTF-8
if sys.stdout:
    sys.stdout.reconfigure(encoding='utf-8')

print("=" * 60)
print("webApp Alberto Snidero - SERVER LOCALE ATTIVO (Porta 5500)")
print("=" * 60)
print("Caricamento backend Flask con SND BOT 2.0, Notizie, Gmail, Calendar e Push...")
print("Apri nel browser: http://localhost:5500")
print("=" * 60, flush=True)

try:
    webbrowser.open("http://localhost:5500")
except Exception:
    pass

# Importa ed avvia il server Flask completo
import server_gemini
server_gemini.app.run(host='0.0.0.0', port=5500, debug=False)
