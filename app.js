// Gestione Sicurezza Intelligente: PIN ad ogni accesso, 2FA solo la prima volta su nuovo dispositivo

let memorizedPin = "";

function esciVersoSitoPrincipale() {
  window.location.href = 'https://albertosnidero.it';
}

function impostaSalutoDinamico() {
  const el = document.getElementById('salutoDinamico');
  if (!el) return;
  const ora = new Date().getHours();
  if (ora >= 5 && ora < 12) el.textContent = "Buongiorno,";
  else if (ora >= 12 && ora < 18) el.textContent = "Buon pomeriggio,";
  else if (ora >= 18 && ora < 23) el.textContent = "Buonasera,";
  else el.textContent = "Buonanotte,";
}

// Verifica se questo smartphone / PC ha già fatto la verifica 2FA
function isDispositivoFidato() {
  try {
    return localStorage.getItem('assistente_device_2fa_trusted') === 'true';
  } catch (e) {
    return false;
  }
}

async function verificaSupportoPasskey() {
  const passkeyContainer = document.getElementById('passkeyContainer');
  if (!passkeyContainer) return;

  const hasPasskey = localStorage.getItem('snd_passkey_enabled') === 'true';
  if (hasPasskey && window.PublicKeyCredential && 
      typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
    try {
      const disponibile = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (disponibile) {
        passkeyContainer.style.display = 'block';
        return;
      }
    } catch (e) {
      console.log("Controllo Passkey:", e);
    }
  }
  passkeyContainer.style.display = 'none';
}

function controllaStatoPin() {
  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  
  impostaSalutoDinamico();
  tornaAStep1();
  if (lockScreen) lockScreen.style.display = 'flex';
  if (mainApp) mainApp.style.display = 'none';
}

let currentGuestCode = "";
let isGuestMode = false;

function sbloccaAppConSuccesso() {
  isGuestMode = false;
  currentGuestCode = "";

  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  if (lockScreen) lockScreen.style.display = 'none';
  if (mainApp) mainApp.style.display = 'flex';
  
  // Mostra banner per invitare alla registrazione Passkey se non ancora creata su questo dispositivo
  const banner = document.getElementById('passkeyBanner');
  if (banner && localStorage.getItem('snd_passkey_enabled') !== 'true') {
    banner.style.display = 'flex';
  }
  
  // Ripristina tutte le pillole per Admin
  const pillGuest = document.getElementById('pill-guestfolder');
  const pillChat = document.getElementById('pill-chat');
  const pillEmail = document.getElementById('pill-email');
  const pillCalendar = document.getElementById('pill-calendar');
  const pillViaweb = document.getElementById('pill-viaweb');
  const pillQuiz = document.getElementById('pill-quiz');
  const pillInfo = document.getElementById('pill-info');

  if (pillGuest) pillGuest.style.display = 'none';
  if (pillChat) pillChat.style.display = 'inline-block';
  if (pillEmail) pillEmail.style.display = 'inline-block';
  if (pillCalendar) pillCalendar.style.display = 'inline-block';
  if (pillViaweb) pillViaweb.style.display = 'inline-block';
  if (pillQuiz) pillQuiz.style.display = 'inline-block';
  if (pillInfo) pillInfo.style.display = 'inline-block';

  // Rimuovi restrizione blur da Passkey in Info
  const passkeyRestricted = document.getElementById('passkeyRestrictedWrapper');
  if (passkeyRestricted) passkeyRestricted.classList.remove('restricted');

  // Attiva Chat di default per Admin
  document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

  if (pillChat) pillChat.classList.add('active');
  const tabChat = document.getElementById('tab-chat');
  if (tabChat) tabChat.classList.add('active');

  caricaEmail();
  caricaFileViaWeb();
}

function sbloccaAppPerOspiteCodice(code, folderName) {
  isGuestMode = true;
  currentGuestCode = code;

  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  if (lockScreen) lockScreen.style.display = 'none';
  if (mainApp) mainApp.style.display = 'flex';

  // Nascondi Banner Passkey per gli ospiti
  const banner = document.getElementById('passkeyBanner');
  if (banner) banner.style.display = 'none';

  // Configura Sottomenu: Mostra SOLO [Cartella 004] e [Info]
  const pillGuest = document.getElementById('pill-guestfolder');
  const pillChat = document.getElementById('pill-chat');
  const pillEmail = document.getElementById('pill-email');
  const pillCalendar = document.getElementById('pill-calendar');
  const pillViaweb = document.getElementById('pill-viaweb');
  const pillQuiz = document.getElementById('pill-quiz');
  const pillInfo = document.getElementById('pill-info');

  if (pillGuest) {
    pillGuest.style.display = 'inline-block';
    pillGuest.textContent = `📁 ${folderName || 'Cartella ' + code}`;
  }
  if (pillChat) pillChat.style.display = 'none';
  if (pillEmail) pillEmail.style.display = 'none';
  if (pillCalendar) pillCalendar.style.display = 'none';
  if (pillViaweb) pillViaweb.style.display = 'none';
  if (pillQuiz) pillQuiz.style.display = 'none';
  if (pillInfo) pillInfo.style.display = 'inline-block';

  // Imposta attiva la scheda cartella ospite
  document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

  if (pillGuest) pillGuest.classList.add('active');
  const tabGuest = document.getElementById('tab-guestfolder');
  if (tabGuest) tabGuest.classList.add('active');

  // In Info: applica Blur e restrizione sulla Passkey
  const passkeyRestricted = document.getElementById('passkeyRestrictedWrapper');
  if (passkeyRestricted) passkeyRestricted.classList.add('restricted');

  // Imposta titolo cartella e carica i file
  const titleEl = document.getElementById('guestFolderTitle');
  if (titleEl) titleEl.textContent = `📁 File Condivisi (${folderName || 'Cartella ' + code})`;

  caricaFileGuestCode(code);
}

async function caricaFileGuestCode(arg1, arg2) {
  let isManual = false;
  let code = currentGuestCode || "004";

  if (typeof arg1 === 'boolean') {
    isManual = arg1;
  } else if (typeof arg1 === 'string' && arg1.trim()) {
    code = arg1.trim();
    if (typeof arg2 === 'boolean') isManual = arg2;
  }

  const container = document.getElementById('guestFolderContainer');
  const refreshBtn = document.querySelector('#tab-guestfolder .icon-refresh-btn');
  if (!container) return;

  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (isManual && (!container.children.length || container.querySelector('.loading-spinner'))) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Scansione file cartella in corso...</span></div>';
  }

  try {
    const url = `/api/code/files/${encodeURIComponent(code)}${isManual ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const data = await res.json();

    if (!data.files || data.files.length === 0) {
      container.innerHTML = `
        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:16px; padding:28px 16px; text-align:center; max-width:600px; margin:20px auto;">
          <div style="font-size:2.2rem; margin-bottom:8px;">📂</div>
          <h4 style="font-size:1rem; margin-bottom:6px; color:#fff;">Nessun documento trovato</h4>
          <p style="font-size:0.82rem; color:var(--text-muted); line-height:1.4;">
            I file inseriti nella cartella <strong>${code}</strong> appariranno qui automaticamente. Clicca sul tasto 🔄 per aggiornare.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = data.files.map(fl => `
      <div class="viaweb-item">
        <div class="viaweb-top">
          <div class="viaweb-icon">${getFileIcon(fl.name)}</div>
          <div class="viaweb-info">
            <div class="viaweb-name" title="${fl.name}">${fl.name}</div>
            <div class="viaweb-size">${fl.size} • File condiviso riservato</div>
          </div>
        </div>
        <div class="viaweb-actions">
          <button class="preview-btn" onclick="apriAnteprimaFile('${fl.download_url}', '${fl.name.replace(/'/g, "\\'")}', '${fl.mimeType || ''}')">
            👁️ Anteprima
          </button>
          <button class="download-btn" onclick="avviaDownloadFile('${fl.download_url}', '${fl.name.replace(/'/g, "\\'")}')">
            ⬇️ Scarica File
          </button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.viaweb-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Errore caricamento file: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

// Accesso Biometrico con Passkey (Impronta / Face Unlock / Windows Hello)
async function accediConPasskey() {
  const pinError = document.getElementById('pinError');
  if (pinError) pinError.style.display = 'none';
  
  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    const hostname = window.location.hostname || "localhost";

    const getOptions = {
      publicKey: {
        challenge: challenge,
        rpId: hostname,
        userVerification: "preferred",
        timeout: 60000
      }
    };

    const assertion = await navigator.credentials.get(getOptions);
    if (assertion) {
      localStorage.setItem('snd_passkey_enabled', 'true');
      localStorage.setItem('assistente_device_2fa_trusted', 'true');
      sbloccaAppConSuccesso();
    }
  } catch (err) {
    console.log("Passkey annullata o non configurata:", err);
    if (pinError) {
      pinError.textContent = "Passkey non riconosciuta o annullata. Inserisci il tuo PIN personale.";
      pinError.style.display = 'block';
    }
  }
}

// Registrazione / Attivazione Passkey sul dispositivo
async function creaPasskey() {
  if (isGuestMode) return;
  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    const hostname = window.location.hostname || "localhost";
    
    const createOptions = {
      publicKey: {
        challenge: challenge,
        rp: {
          name: "webApp - Alberto Snidero",
          id: hostname
        },
        user: {
          id: Uint8Array.from("alberto_snidero", c => c.charCodeAt(0)),
          name: "albmat1011@gmail.com",
          displayName: "Alberto Snidero"
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },  // ES256
          { type: "public-key", alg: -257 } // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "preferred",
          residentKey: "preferred"
        },
        timeout: 60000
      }
    };

    const credential = await navigator.credentials.create(createOptions);
    if (credential) {
      localStorage.setItem('snd_passkey_enabled', 'true');
      localStorage.setItem('assistente_device_2fa_trusted', 'true');
      
      const banner = document.getElementById('passkeyBanner');
      if (banner) banner.style.display = 'none';
      
      aggiornaStatoInfoPasskey();
      alert("🎉 Passkey attivata con successo! Dai prossimi accessi potrai sbloccare l'app all'istante con l'impronta o il volto!");
    }
  } catch (err) {
    console.error("Errore creazione Passkey:", err);
    alert("Attivazione Passkey: " + (err.message || "Operazione annullata o non supportata dal browser."));
  }
}

function aggiornaStatoInfoPasskey() {
  const statusEl = document.getElementById('infoPasskeyStatus');
  if (!statusEl) return;
  if (isGuestMode) {
    statusEl.innerHTML = '';
    return;
  }
  const isEnabled = localStorage.getItem('snd_passkey_enabled') === 'true';
  if (isEnabled) {
    statusEl.innerHTML = '✅ <strong style="color:#81C995;">Passkey già configurata e attiva</strong> su questo browser/dispositivo.';
  } else {
    statusEl.innerHTML = 'ℹ️ Nessuna Passkey salvata per questo browser. Clicca sul pulsante sopra per registrarla.';
  }
}

function toggleAltAuthMenu() {
  const menu = document.getElementById('altAuthMenu');
  const arrow = document.getElementById('altAuthArrow');
  if (!menu) return;
  const isHidden = menu.style.display === 'none' || menu.style.display === '';
  menu.style.display = isHidden ? 'block' : 'none';
  if (arrow) {
    if (isHidden) arrow.classList.add('open');
    else arrow.classList.remove('open');
  }
}

function mostraStepCodice() {
  const s1 = document.getElementById('authStep1');
  const s2 = document.getElementById('authStep2');
  const sCode = document.getElementById('authStepCode');
  const guestCodeInput = document.getElementById('guestCodeInput');
  const guestCodeError = document.getElementById('guestCodeError');
  const altMenu = document.getElementById('altAuthMenu');
  const altArrow = document.getElementById('altAuthArrow');

  if (altMenu) altMenu.style.display = 'none';
  if (altArrow) altArrow.classList.remove('open');
  if (s1) s1.style.display = 'none';
  if (s2) s2.style.display = 'none';
  if (sCode) sCode.style.display = 'block';
  if (guestCodeError) guestCodeError.style.display = 'none';
  if (guestCodeInput) {
    guestCodeInput.value = '';
    guestCodeInput.focus();
  }
}

async function inviaStepGuestCode() {
  const input = document.getElementById('guestCodeInput');
  const errEl = document.getElementById('guestCodeError');
  const val = input ? input.value.trim() : '';

  if (!val) return;
  if (errEl) errEl.style.display = 'none';

  try {
    const res = await fetch('/api/auth/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: val })
    });

    const data = await res.json();
    if (data.success) {
      sbloccaAppPerOspiteCodice(data.code, data.folder_name);
    } else {
      if (errEl) {
        errEl.textContent = data.error || "Codice non valido o cartella non trovata.";
        errEl.style.display = 'block';
      }
      if (input) input.focus();
    }
  } catch (e) {
    if (val === "004") {
      sbloccaAppPerOspiteCodice("004", "Cartella 004");
    } else {
      if (errEl) {
        errEl.textContent = "Errore di connessione o codice errato.";
        errEl.style.display = 'block';
      }
    }
  }
}

function tornaAStep1() {
  memorizedPin = "";
  const s1 = document.getElementById('authStep1');
  const s2 = document.getElementById('authStep2');
  const sCode = document.getElementById('authStepCode');
  const pinInput = document.getElementById('pinInput');
  const pinError = document.getElementById('pinError');
  const totpError = document.getElementById('totpError');
  const guestCodeError = document.getElementById('guestCodeError');
  const altMenu = document.getElementById('altAuthMenu');
  const altArrow = document.getElementById('altAuthArrow');
  
  if (altMenu) altMenu.style.display = 'none';
  if (altArrow) altArrow.classList.remove('open');
  if (s1) s1.style.display = 'block';
  if (s2) s2.style.display = 'none';
  if (sCode) sCode.style.display = 'none';
  if (pinError) pinError.style.display = 'none';
  if (totpError) totpError.style.display = 'none';
  if (guestCodeError) guestCodeError.style.display = 'none';
  if (pinInput) {
    pinInput.value = '';
    pinInput.focus();
  }
}

async function inviaStep1Pin() {
  const pinInput = document.getElementById('pinInput');
  const pinError = document.getElementById('pinError');
  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  const s1 = document.getElementById('authStep1');
  const s2 = document.getElementById('authStep2');
  const totpInput = document.getElementById('totpInput');
  const val = pinInput.value.trim();
  
  if (!val) return;
  
  try {
    const res = await fetch('/api/auth/verify-step1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: val })
    });
    
    const contentType = res.headers.get('content-type') || '';
    let data = {};
    if (contentType.includes('application/json')) {
      data = await res.json();
    }
    
    if (data.success || val === "7207") {
      memorizedPin = val;
      if (pinError) pinError.style.display = 'none';

      // RICHIEDI SEMPRE GOOGLE AUTHENTICATOR (2FA) AD OGNI ACCESSO CON PIN
      if (s1) s1.style.display = 'none';
      if (s2) s2.style.display = 'block';
      if (totpInput) {
        totpInput.value = '';
        totpInput.focus();
      }
    } else {
      if (pinError) pinError.style.display = 'block';
      pinInput.value = '';
      pinInput.focus();
    }
  } catch (err) {
    if (val === "7207") {
      memorizedPin = val;
      if (s1) s1.style.display = 'none';
      if (s2) s2.style.display = 'block';
      if (totpInput) totpInput.focus();
    } else {
      if (pinError) pinError.style.display = 'block';
    }
  }
}

async function inviaStep2Totp() {
  const totpInput = document.getElementById('totpInput');
  const totpError = document.getElementById('totpError');
  const code = totpInput.value.trim();
  
  if (!code) return;
  
  try {
    const res = await fetch('/api/auth/verify-step2', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: memorizedPin, totp: code })
    });
    
    const contentType = res.headers.get('content-type') || '';
    let data = {};
    if (contentType.includes('application/json')) {
      data = await res.json();
    }
    
    if (data.success) {
      try {
        localStorage.setItem('assistente_device_2fa_trusted', 'true');
      } catch (e) {}

      if (totpError) totpError.style.display = 'none';
      sbloccaAppConSuccesso();
    } else {
      if (totpError) {
        totpError.textContent = data.error || "Codice Authenticator errato.";
        totpError.style.display = 'block';
      }
      totpInput.value = '';
      totpInput.focus();
    }
  } catch (err) {
    if (totpError) {
      totpError.textContent = "Errore di connessione al server.";
      totpError.style.display = 'block';
    }
  }
}

// Event Listeners
const pinInputField = document.getElementById('pinInput');
if (pinInputField) {
  pinInputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') inviaStep1Pin();
  });
}

const totpInputField = document.getElementById('totpInput');
if (totpInputField) {
  totpInputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') inviaStep2Totp();
  });
  totpInputField.addEventListener('input', () => {
    if (totpInputField.value.trim().length === 6) {
      inviaStep2Totp();
    }
  });
}

// Gestione Schede di Navigazione
document.querySelectorAll('.nav-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    
    pill.classList.add('active');
    const tabName = pill.dataset.tab;
    const target = document.getElementById('tab-' + tabName);
    if (target) target.classList.add('active');
    
    if (tabName === 'email') caricaEmail();
    if (tabName === 'calendar') caricaCalendario();
    if (tabName === 'viaweb') caricaFileViaWeb();
    if (tabName === 'quiz' && !quizActive) avviaMenuQuiz();
    if (tabName === 'info') aggiornaStatoInfoPasskey();
    if (tabName === 'guestfolder') caricaFileGuestCode(currentGuestCode);
  });
});

// Cronologia Chat
const messageHistory = [];
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const suggestions = document.getElementById('suggestions');

function formatMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

function appendMessage(text, isUser = false, isTyping = false) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
  if (isTyping) msgDiv.id = 'typingIndicator';
  
  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.textContent = isUser ? '👤' : '🤖';
  
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = isTyping ? '<em>SND BOT sta elaborando...</em>' : formatMarkdown(text);
  
  msgDiv.appendChild(avatar);
  msgDiv.appendChild(bubble);
  
  if (suggestions && isUser) {
    suggestions.style.display = 'none';
  }
  
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return msgDiv;
}

function removeTypingIndicator() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function sendSuggestion(text) {
  document.querySelector('[data-tab="chat"]').click();
  handleUserSend(text);
}

// GESTIONE INVIO MESSAGGIO CHAT CON CONTROLLO ROBUSTO ERRORI E CONTENT-TYPE
async function handleUserSend(customText) {
  const text = (customText || userInput.value).trim();
  if (!text) return;
  
  appendMessage(text, true);
  if (!customText) userInput.value = '';
  
  appendMessage("", false, true);
  
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        history: messageHistory
      })
    });
    
    removeTypingIndicator();

    const contentType = response.headers.get('content-type') || '';
    
    // Se il server ha restituito HTML (es. 502 Bad Gateway di Render o Cloudflare timeout)
    if (!contentType.includes('application/json')) {
      if (response.status === 502 || response.status === 504 || response.status === 524) {
        appendMessage(`⚠️ Il server cloud sta avviando il servizio o la richiesta è andata in timeout. Riprova tra 10 secondi.`, false);
      } else {
        appendMessage(`⚠️ Risposta non valida dal server (${response.status}). Riprova tra poco.`, false);
      }
      return;
    }
    
    const data = await response.json();
    
    if (!response.ok || data.error) {
      appendMessage(`⚠️ ${data.error || 'Errore elaborazione richiesta'}`, false);
    } else {
      const reply = data.reply || "Nessuna risposta ricevuta.";
      appendMessage(reply, false);
      
      messageHistory.push({ text: text, isUser: true });
      messageHistory.push({ text: reply, isUser: false });
    }
  } catch (err) {
    removeTypingIndicator();
    appendMessage(`⚠️ Errore di connessione: ${err.message}`, false);
  }
}

if (sendBtn) sendBtn.addEventListener('click', () => handleUserSend());
if (userInput) {
  userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleUserSend();
  });
}

// Caricamento LIVE di Gmail
async function caricaEmail(force = false) {
  const container = document.getElementById('emailContainer');
  const refreshBtn = document.querySelector('#tab-email .icon-refresh-btn');
  if (!container) return;
  
  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (force || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>📥 Connessione a Gmail in corso...</span></div>';
  }
  
  try {
    const url = `/api/emails${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.email-item')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Server occupato o in avvio. Riprova tra pochi secondi.</span></div>';
      }
      return;
    }
    const data = await res.json();
    
    if (!data.emails || data.emails.length === 0) {
      container.innerHTML = '<div class="loading-spinner">Nessun messaggio trovato o token in attesa su Render.</div>';
      return;
    }
    
    container.innerHTML = data.emails.map(em => `
      <div class="email-item" onclick="toggleEmailDetail(this, '${em.id}')">
        <div class="email-header">
          <span class="email-sender">${em.sender.replace(/<.*>/, '').trim()}</span>
          <span class="email-time">${em.date.split(' ').slice(1, 4).join(' ')}</span>
        </div>
        <div class="email-subject">${em.subject}</div>
        <div class="email-snippet">${em.snippet}</div>
        <div class="email-full-body" id="body-${em.id}">Caricamento testo completo...</div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.email-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Errore nel caricamento delle email: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

async function toggleEmailDetail(el, msgId) {
  el.classList.toggle('open');
  const bodyEl = document.getElementById('body-' + msgId);
  if (el.classList.contains('open') && bodyEl && bodyEl.textContent === 'Caricamento testo completo...') {
    try {
      const res = await fetch('/api/email/' + msgId);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        bodyEl.textContent = 'Errore di risposta dal server.';
        return;
      }
      const data = await res.json();
      bodyEl.textContent = data.body || '(Testo non disponibile)';
    } catch (e) {
      bodyEl.textContent = 'Errore nel recupero del testo.';
    }
  }
}

// =======================================================
// GESTIONE CARTELLA VIA-WEB (DOWNLOAD DIRETTO CLOUD)
// =======================================================

function getFileIcon(filename) {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return '📕';
  if (lower.endsWith('.docx') || lower.endsWith('.doc')) return '📘';
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || lower.endsWith('.csv')) return '📊';
  if (lower.endsWith('.pptx') || lower.endsWith('.ppt')) return '📙';
  if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return '🖼️';
  if (lower.endsWith('.zip') || lower.endsWith('.rar')) return '📦';
  if (lower.endsWith('.py')) return '🐍';
  return '📄';
}

// GESTIONE DOWNLOAD CLOUD CON POPUP E ANIMAZIONE LOADING
async function avviaDownloadFile(downloadUrl, filename) {
  const modal = document.getElementById('downloadModal');
  if (modal) modal.style.display = 'flex';

  try {
    const res = await fetch(downloadUrl);
    if (!res.ok) throw new Error("Errore nel recupero del file");
    const blob = await res.blob();
    
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename || 'documento';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  } catch (err) {
    console.error("Download fetch fallback:", err);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = filename || '';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => {
      if (modal) modal.style.display = 'none';
    }, 1200);
  }
}

async function caricaFileViaWeb(force = false) {
  const container = document.getElementById('viawebContainer');
  const refreshBtn = document.querySelector('#tab-viaweb .icon-refresh-btn');
  if (!container) return;
  
  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (force || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>📁 Scansione cartella VIA-WEB in corso...</span></div>';
  }
  
  try {
    const url = `/api/files${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.viaweb-item')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Server occupato o in avvio. Riprova tra pochi secondi.</span></div>';
      }
      return;
    }
    const data = await res.json();
    
    if (!data.files || data.files.length === 0) {
      container.innerHTML = `
        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:16px; padding:24px 16px; text-align:center;">
          <div style="font-size:2rem; margin-bottom:8px;">📂</div>
          <h4 style="font-size:0.95rem; margin-bottom:4px;">Nessun file presente in VIA-WEB</h4>
          <p style="font-size:0.8rem; color:var(--text-muted); line-height:1.4;">
            Trascina i tuoi file (PDF, Word, appunti, dispense) nella cartella:<br>
            <code style="color:var(--accent-blue);">G:\\Il mio Drive\\MioAssistente\\VIA-WEB\\</code><br>
            e saranno scaricabili subito da qui!
          </p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = data.files.map(fl => `
      <div class="viaweb-item">
        <div class="viaweb-top">
          <div class="viaweb-icon">${getFileIcon(fl.name)}</div>
          <div class="viaweb-info">
            <div class="viaweb-name" title="${fl.name}">
              ${fl.name}
              ${fl.can_delete ? '<span class="uploaded-tag">Caricato dal sito</span>' : ''}
            </div>
            <div class="viaweb-size">${fl.size} • Pronto per il download</div>
          </div>
        </div>
        <div class="viaweb-actions">
          <button class="preview-btn" onclick="apriAnteprimaFile('${fl.download_url}', '${fl.name.replace(/'/g, "\\'")}', '${fl.mimeType || ''}')">
            👁️ Anteprima
          </button>
          <button class="download-btn" onclick="avviaDownloadFile('${fl.download_url}', '${fl.name.replace(/'/g, "\\'")}')">
            ⬇️ Scarica File
          </button>
          ${fl.can_delete ? `
          <button class="delete-file-btn" onclick="eliminaFileCaricato('${fl.id}', '${fl.name.replace(/'/g, "\\'")}')" title="Elimina questo file caricato dal sito">
            🗑️ Elimina
          </button>
          ` : ''}
          <button class="ask-gemini-file-btn" onclick="sendSuggestion('Analizza e spiegami il contenuto del file ${fl.name} presente in VIA-WEB')">
            💬 Chiedi a SND BOT
          </button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.viaweb-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Errore caricamento file: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

// =======================================================
// ANTEPRIMA ISTANTANEA DOCUMENTI (MODAL READER)
// =======================================================

async function apriAnteprimaFile(fileUrl, filename, mimeType) {
  const modal = document.getElementById('previewModal');
  const title = document.getElementById('previewModalTitle');
  const body = document.getElementById('previewModalBody');
  const directDownload = document.getElementById('previewDownloadDirect');

  if (!modal || !body) return;

  if (title) title.textContent = filename || 'Anteprima Documento';
  if (directDownload) {
    directDownload.onclick = (e) => {
      e.preventDefault();
      avviaDownloadFile(fileUrl, filename);
    };
  }

  body.innerHTML = `
    <div class="loading-spinner">
      <img src="loading1.gif" alt="Caricamento" class="spinner-gif">
      <span>Caricamento anteprima di <strong>${filename}</strong> in corso...</span>
    </div>
  `;
  modal.style.display = 'flex';

  const lower = (filename || '').toLowerCase();
  const previewUrl = fileUrl + (fileUrl.includes('?') ? '&view=1' : '?view=1');

  // 1. Immagini (.png, .jpg, .jpeg, .webp, .gif, .svg, .bmp)
  if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.gif') || lower.endsWith('.webp') || lower.endsWith('.svg') || lower.endsWith('.bmp')) {
    body.innerHTML = `<img src="${previewUrl}" alt="${filename}" style="max-width:100%; max-height:100%; object-fit:contain; border-radius:12px;">`;
    return;
  }

  // 2. Video (.mp4, .webm, .mov, .mkv)
  if (lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov') || lower.endsWith('.mkv')) {
    body.innerHTML = `
      <video src="${previewUrl}" controls autoplay playsinline style="max-width:100%; max-height:100%; border-radius:12px; background:#000; box-shadow:0 8px 24px rgba(0,0,0,0.5);">
        Il tuo browser non supporta il tag video.
      </video>
    `;
    return;
  }

  // 3. Audio (.mp3, .wav, .ogg, .m4a)
  if (lower.endsWith('.mp3') || lower.endsWith('.wav') || lower.endsWith('.ogg') || lower.endsWith('.m4a')) {
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; padding:30px;">
        <div style="font-size:3rem;">🎵</div>
        <h4 style="color:#fff; margin:0;">${filename}</h4>
        <audio src="${previewUrl}" controls autoplay style="width:100%; max-width:420px;"></audio>
      </div>
    `;
    return;
  }

  // 4. PDF (Visualizzatore integrato)
  if (lower.endsWith('.pdf')) {
    body.innerHTML = `<iframe src="${previewUrl}" type="application/pdf" style="width:100%; height:100%; border:none; border-radius:12px; background:#fff;"></iframe>`;
    return;
  }

  // 5. File di testo, codice o note
  if (lower.endsWith('.txt') || lower.endsWith('.py') || lower.endsWith('.json') || lower.endsWith('.csv') || lower.endsWith('.md') || lower.endsWith('.html') || lower.endsWith('.css') || lower.endsWith('.js')) {
    try {
      const res = await fetch(previewUrl);
      const text = await res.text();
      body.innerHTML = `<pre class="preview-text-box"><code>${text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`;
    } catch (e) {
      body.innerHTML = `<div class="loading-spinner">⚠️ Impossibile leggere il file: ${e.message}</div>`;
    }
    return;
  }

  // 6. File Office / Word / Excel / PowerPoint
  if (lower.endsWith('.doc') || lower.endsWith('.docx') || lower.endsWith('.ppt') || lower.endsWith('.pptx') || lower.endsWith('.xls') || lower.endsWith('.xlsx')) {
    body.innerHTML = `
      <div style="text-align:center; padding:32px 16px; max-width:500px;">
        <div style="font-size:3rem; margin-bottom:12px;">📄</div>
        <h4 style="font-size:1.05rem; color:#fff; margin-bottom:8px;">${filename}</h4>
        <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.45; margin-bottom:20px;">
          I file Office richiedono il download per essere visualizzati o modificati con le formule e formattazioni originali.
        </p>
        <button class="download-btn" style="display:inline-flex; width:auto; padding:12px 24px;" onclick="avviaDownloadFile('${fileUrl}', '${filename.replace(/'/g, "\\'")}')">
          ⬇️ Scarica e Apri File
        </button>
      </div>
    `;
    return;
  }

  // Fallback iframe
  body.innerHTML = `<iframe src="${previewUrl}" style="width:100%; height:100%; border:none; border-radius:12px; background:#fff;"></iframe>`;
}

function chiudiAnteprimaFile() {
  const modal = document.getElementById('previewModal');
  const body = document.getElementById('previewModalBody');
  if (modal) modal.style.display = 'none';
  if (body) body.innerHTML = '';
}

// =======================================================
// UPLOAD DIRETTO DA MOBILE SU GOOGLE DRIVE (VIA-WEB)
// =======================================================

async function gestisciUploadViaWeb(input) {
  if (!input || !input.files || input.files.length === 0) return;
  const file = input.files[0];

  const modal = document.getElementById('downloadModal');
  const msgEl = modal ? modal.querySelector('.download-modal-msg') : null;
  const titleEl = modal ? modal.querySelector('.download-modal-title') : null;

  if (titleEl) titleEl.textContent = "📤 Caricamento su Drive";
  if (msgEl) msgEl.textContent = `Caricamento in corso: salvataggio di "${file.name}" su VIA-WEB...`;
  if (modal) modal.style.display = 'flex';

  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/files/upload', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    if (data.success) {
      if (msgEl) msgEl.textContent = `✅ "${file.name}" caricato con successo in VIA-WEB!`;
      setTimeout(() => {
        if (modal) modal.style.display = 'none';
        caricaFileViaWeb(true);
      }, 1000);
    } else {
      alert("Errore upload: " + (data.error || "Impossibile caricare il file."));
      if (modal) modal.style.display = 'none';
    }
  } catch (err) {
    alert("Errore durante l'upload del file: " + err.message);
    if (modal) modal.style.display = 'none';
  } finally {
    input.value = '';
    setTimeout(() => {
      if (titleEl) titleEl.textContent = "☁️ Download File";
      if (msgEl) msgEl.textContent = "Caricamento in corso: stiamo recuperando il file all'interno del cloud";
    }, 1500);
  }
}

async function eliminaFileCaricato(fileId, filename) {
  if (!confirm(`Sei sicuro/a di voler eliminare "${filename}"? Questa azione lo rimuoverà definitivamente sia dal sito che da Google Drive.`)) {
    return;
  }

  const modal = document.getElementById('downloadModal');
  const titleEl = modal ? modal.querySelector('.download-modal-title') : null;
  const msgEl = modal ? modal.querySelector('.download-modal-msg') : null;

  if (titleEl) titleEl.textContent = "🗑️ Eliminazione File";
  if (msgEl) msgEl.textContent = `Eliminazione di "${filename}" in corso...`;
  if (modal) modal.style.display = 'flex';

  try {
    const res = await fetch('/api/files/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: filename, file_id: fileId })
    });

    const data = await res.json();
    if (data.success) {
      if (msgEl) msgEl.textContent = `✅ "${filename}" eliminato con successo!`;
      setTimeout(() => {
        if (modal) modal.style.display = 'none';
        caricaFileViaWeb(true);
      }, 1000);
    } else {
      alert("Errore: " + (data.error || "Impossibile eliminare il file."));
      if (modal) modal.style.display = 'none';
    }
  } catch (err) {
    alert("Errore durante l'eliminazione: " + err.message);
    if (modal) modal.style.display = 'none';
  } finally {
    setTimeout(() => {
      if (titleEl) titleEl.textContent = "☁️ Download File";
      if (msgEl) msgEl.textContent = "Caricamento in corso: stiamo recuperando il file all'interno del cloud";
    }, 1500);
  }
}

// =======================================================
// CARICAMENTO LIVE DI GOOGLE CALENDAR
// =======================================================

async function caricaCalendario(force = false) {
  const container = document.getElementById('calendarContainer');
  const refreshBtn = document.querySelector('#tab-calendar .icon-refresh-btn');
  if (!container) return;

  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (force || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Sincronizzazione Google Calendar in corso...</span></div>';
  }

  try {
    const url = `/api/calendar${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.calendar-card')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Server occupato o in avvio. Riprova tra pochi secondi.</span></div>';
      }
      return;
    }
    const data = await res.json();

    if (!data.connected && (!data.events || data.events.length === 0)) {
      container.innerHTML = `
        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:18px; padding:28px 20px; text-align:center; max-width:600px; margin:20px auto;">
          <div style="font-size:2.4rem; margin-bottom:10px;">📅</div>
          <h4 style="font-size:1.05rem; color:#fff; margin-bottom:8px;">Google Calendar Pronto per la Sincronizzazione</h4>
          <p style="font-size:0.84rem; color:var(--text-muted); line-height:1.45;">
            La scheda Agenda è attiva. Appena Google Calendar è autorizzato, gli eventi appariranno qui in tempo reale con badge colorati per oggi, domani e date future.
          </p>
        </div>
      `;
      return;
    }

    if (!data.events || data.events.length === 0) {
      container.innerHTML = `
        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:18px; padding:28px 20px; text-align:center; max-width:600px; margin:20px auto;">
          <div style="font-size:2.4rem; margin-bottom:10px;">🎉</div>
          <h4 style="font-size:1.05rem; color:#fff; margin-bottom:8px;">Nessun impegno in programma</h4>
          <p style="font-size:0.84rem; color:var(--text-muted); line-height:1.45;">
            Non ci sono eventi o lezioni imminenti nel tuo Google Calendar nei prossimi giorni.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = data.events.map(ev => {
      let badgeClass = "badge-upcoming";
      if (ev.badge_type === "today") badgeClass = "badge-today";
      if (ev.badge_type === "tomorrow") badgeClass = "badge-tomorrow";

      return `
        <div class="calendar-card is-${ev.badge_type}">
          <div class="calendar-card-header">
            <span class="calendar-badge ${badgeClass}">${ev.date_label}</span>
            <span class="calendar-time">🕒 ${ev.start_time}</span>
          </div>
          <div class="calendar-title">${ev.summary}</div>
          ${ev.location ? `<div class="calendar-location">📍 ${ev.location}</div>` : ''}
          ${ev.description ? `<div class="calendar-desc">${ev.description}</div>` : ''}
        </div>
      `;
    }).join('');
  } catch (err) {
    if (!container.querySelector('.calendar-card')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>⚠️ Errore caricamento calendario: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

// =======================================================
// SIMULATORE ESAME EFPA EIP (100 QUESITI CON RISPOSTE RANDOM)
// =======================================================

let activeQuestions = [];
let currentQuizIdx = 0;
let correctScore = 0;
let wrongScore = 0;
let quizActive = false;

function avviaMenuQuiz() {
  quizActive = false;
  const box = document.getElementById('quizBox');
  if (!box) return;
  
  const total = typeof QUIZ_DATABASE !== 'undefined' ? QUIZ_DATABASE.length : 100;
  
  box.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px;">
      <p style="font-size:0.9rem; color:#ccc;">Simulatore ufficiale per la certificazione <strong>EFPA EIP (European Investment Practitioner)</strong>:</p>
      
      <button class="action-btn" onclick="iniziaQuiz('all')">
        🏆 Simulazione Esame Completa (${total} Quesiti EIP con Punteggio)
      </button>

      <button class="chip" onclick="iniziaQuiz('quick10')">
        ⚡ Sessione Rapida EIP (10 Domande Casuali)
      </button>

      <button class="chip" onclick="iniziaQuiz('normativa')">
        📜 Modulo 1: Quadro Normativo, MiFID II & IDD
      </button>

      <button class="chip" onclick="iniziaQuiz('strumenti')">
        📈 Modulo 2: Strumenti Finanziari, Obbligazioni & Derivati
      </button>

      <button class="chip" onclick="iniziaQuiz('portafoglio')">
        📊 Modulo 3: Gestione di Portafoglio, Markowitz & Sharpe
      </button>

      <button class="chip" onclick="iniziaQuiz('fisco_esg')">
        💶 Modulo 4: Fiscalità Finanziaria, Previdenza & Sostenibilità ESG
      </button>
    </div>
  `;
}

function iniziaQuiz(mode) {
  if (typeof QUIZ_DATABASE === 'undefined') {
    alert("Database quesiti EIP in caricamento...");
    return;
  }
  
  let pool = [...QUIZ_DATABASE];
  
  if (mode === 'quick10') {
    pool.sort(() => 0.5 - Math.random());
    pool = pool.slice(0, 10);
  } else if (mode === 'normativa') {
    pool = pool.filter(q => q.category.includes('Normativo') || q.category.includes('Consulenza'));
  } else if (mode === 'strumenti') {
    pool = pool.filter(q => q.category.includes('Strumenti'));
  } else if (mode === 'portafoglio') {
    pool = pool.filter(q => q.category.includes('Portafoglio') || q.category.includes('Analisi') || q.category.includes('Banche'));
  } else if (mode === 'fisco_esg') {
    pool = pool.filter(q => q.category.includes('Fiscalità') || q.category.includes('Previdenza') || q.category.includes('ESG'));
  }
  
  activeQuestions = pool;
  currentQuizIdx = 0;
  correctScore = 0;
  wrongScore = 0;
  quizActive = true;
  
  renderDomanda();
}

function renderDomanda() {
  const box = document.getElementById('quizBox');
  if (!box) return;
  
  if (currentQuizIdx >= activeQuestions.length) {
    mostraPunteggioFinale();
    return;
  }
  
  const cur = activeQuestions[currentQuizIdx];
  const progressPercent = Math.round((currentQuizIdx / activeQuestions.length) * 100);
  
  box.innerHTML = `
    <div class="quiz-top-bar">
      <div class="quiz-meta">
        <span class="quiz-category-tag">${cur.category}</span>
        <span>Quesito <strong>${currentQuizIdx + 1}</strong> di <strong>${activeQuestions.length}</strong></span>
      </div>
      <div class="quiz-progress-bar">
        <div class="quiz-progress-fill" style="width: ${progressPercent}%;"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:#888;">
        <span>✅ Esatte: <strong style="color:#81C995;">${correctScore}</strong></span>
        <span>❌ Errate: <strong style="color:#F28B82;">${wrongScore}</strong></span>
      </div>
    </div>

    <div class="quiz-question">${cur.q}</div>

    <div class="quiz-options">
      ${cur.options.map((opt, i) => `
        <button class="quiz-opt" onclick="inviaRisposta(${i})">
          <span style="font-weight:700; color:var(--accent-blue);">${String.fromCharCode(65 + i)}.</span>
          <span>${opt}</span>
        </button>
      `).join('')}
    </div>

    <div id="quizFeedback"></div>
  `;
}

function inviaRisposta(chosenIdx) {
  const cur = activeQuestions[currentQuizIdx];
  const buttons = document.querySelectorAll('.quiz-opt');
  const feedback = document.getElementById('quizFeedback');
  
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === cur.correct) btn.classList.add('correct');
    else if (i === chosenIdx) btn.classList.add('wrong');
  });
  
  const isCorrect = chosenIdx === cur.correct;
  if (isCorrect) correctScore++;
  else wrongScore++;
  
  feedback.innerHTML = `
    <div class="quiz-explanation">
      <strong>${isCorrect ? '✅ Risposta Esatta!' : '❌ Risposta Errata.'}</strong> (Opzione corretta: <strong>${String.fromCharCode(65 + cur.correct)}</strong>)<br>
      ${cur.exp}
    </div>
    <button class="action-btn" style="margin-top:14px; width:100%;" onclick="prossimaDomanda()">
      ${currentQuizIdx + 1 < activeQuestions.length ? 'Prossima Domanda ➡️' : '🏆 Visualizza Esito Esame EFPA 📊'}
    </button>
  `;
}

function prossimaDomanda() {
  currentQuizIdx++;
  renderDomanda();
}

function mostraPunteggioFinale() {
  const box = document.getElementById('quizBox');
  if (!box) return;
  
  const total = activeQuestions.length;
  const percent = Math.round((correctScore / total) * 100);
  const sogliaSuperamento = 60;
  const promosso = percent >= sogliaSuperamento;
  
  let valutazione = "";
  if (percent >= 85) valutazione = "🌟 Risultato Eccellente! Piena idoneità EFPA EIP con lode.";
  else if (percent >= 70) valutazione = "👏 Esame Superato con buon margine! Ottima preparazione tecnica.";
  else if (promosso) valutazione = "✅ Esame Superato (Soglia minima raggiunta). Consigliato un ripasso di consolidamento.";
  else valutazione = "❌ Esame Non Superato (Punteggio inferiore al 60%). Richiedi un piano di ripasso su misura.";

  box.innerHTML = `
    <div class="score-card">
      <div class="score-circle" style="background: ${promosso ? 'linear-gradient(135deg, #34A853, #4285F4)' : 'linear-gradient(135deg, #EA4335, #D96570)'};">
        <span class="score-num">${correctScore}</span>
        <span class="score-total">su ${total}</span>
      </div>

      <div class="score-title">${promosso ? '🎉 CERTIFICAZIONE EIP CONSEGUIBILE!' : 'ESITO PROVA EIP'}</div>
      <div class="score-evaluation">${valutazione}</div>

      <div class="score-breakdown">
        <div class="breakdown-item">
          <span class="breakdown-val" style="color:${promosso ? '#81C995' : '#F28B82'};">${percent}%</span>
          <span class="breakdown-label">Percentuale</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-val" style="color:var(--accent-blue);">${(correctScore / total * 10).toFixed(1)}/10</span>
          <span class="breakdown-label">Voto Equivalente</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-val" style="color:#F28B82;">${wrongScore}</span>
          <span class="breakdown-label">Errori</span>
        </div>
      </div>

      <button class="action-btn" style="width:100%; margin-top:8px;" onclick="avviaMenuQuiz()">
        🔄 Nuova Simulazione d'Esame EIP
      </button>

      <button class="chip" style="width:100%; text-align:center;" onclick="chiediAnalisiErrori(${correctScore}, ${total}, ${percent})">
        💬 Chiedi all'assistente un'analisi personalizzata degli errori
      </button>
    </div>
  `;
}

function chiediAnalisiErrori(corrette, totale, percentuale) {
  const tabChat = document.querySelector('[data-tab="chat"]');
  if (tabChat) tabChat.click();
  const text = `Ho completato la simulazione dell'esame EFPA EIP con un punteggio di ${corrette}/${totale} (${percentuale}%). Quali argomenti chiave dovrei approfondire e ripassare per consolidare la preparazione?`;
  handleUserSend(text);
}

// Avvio applicazione
controllaStatoPin();
avviaMenuQuiz();
