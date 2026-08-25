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

const ROBOT_AVATAR_SVG = `<svg viewBox="0 0 800 800" fill="currentColor" class="robot-avatar-icon"><path fill-rule="evenodd" d="M 760 467 L 756 468 L 753 469 L 751 470 L 748 472 L 745 474 L 741 478 L 738 482 L 735 488 L 734 491 L 733 497 L 733 569 L 734 575 L 735 578 L 738 584 L 741 588 L 745 592 L 748 594 L 754 597 L 757 598 L 760 599 L 772 599 L 776 598 L 779 597 L 781 596 L 783 594 L 786 593 L 793 586 L 795 583 L 796 581 L 796 579 L 798 576 L 799 571 L 799 494 L 798 490 L 797 487 L 795 483 L 793 480 L 786 473 L 783 471 L 779 469 L 776 468 L 772 467 Z M 27 467 L 23 468 L 20 469 L 16 471 L 13 473 L 6 480 L 4 483 L 2 487 L 1 490 L 0 494 L 0 571 L 1 576 L 3 579 L 3 581 L 4 583 L 6 586 L 13 593 L 16 594 L 18 596 L 20 597 L 23 598 L 27 599 L 39 599 L 42 598 L 45 597 L 51 594 L 54 592 L 58 588 L 61 584 L 64 578 L 65 575 L 66 569 L 66 497 L 65 491 L 64 488 L 61 482 L 58 478 L 54 474 L 51 472 L 48 470 L 46 469 L 43 468 L 39 467 Z M 393 33 L 387 34 L 383 35 L 379 36 L 376 38 L 374 38 L 366 42 L 363 44 L 360 46 L 356 49 L 349 56 L 346 60 L 344 63 L 342 66 L 338 74 L 338 76 L 336 79 L 335 83 L 334 87 L 333 95 L 333 104 L 334 111 L 335 116 L 336 119 L 337 122 L 338 125 L 342 133 L 344 135 L 345 138 L 349 143 L 356 150 L 361 154 L 364 155 L 367 158 L 366 233 L 195 233 L 185 234 L 179 235 L 175 236 L 171 237 L 168 238 L 165 239 L 162 240 L 148 247 L 145 249 L 142 251 L 139 253 L 133 258 L 125 266 L 121 271 L 117 276 L 116 279 L 114 281 L 112 284 L 108 292 L 108 294 L 106 297 L 105 300 L 104 303 L 103 306 L 102 310 L 101 315 L 100 321 L 100 676 L 101 683 L 102 688 L 103 692 L 104 696 L 105 699 L 107 702 L 107 704 L 114 718 L 116 721 L 118 724 L 121 728 L 125 733 L 133 741 L 139 746 L 142 748 L 145 750 L 148 752 L 162 759 L 165 760 L 168 761 L 171 762 L 175 763 L 179 764 L 185 765 L 195 766 L 604 766 L 614 765 L 620 764 L 624 763 L 628 762 L 631 761 L 634 760 L 637 758 L 639 758 L 649 753 L 651 751 L 654 750 L 657 748 L 661 745 L 669 737 L 671 735 L 677 729 L 681 724 L 683 721 L 684 718 L 686 716 L 692 704 L 693 701 L 694 698 L 695 695 L 696 692 L 697 688 L 698 683 L 699 676 L 699 326 L 698 317 L 697 312 L 696 308 L 695 304 L 694 301 L 693 298 L 691 295 L 691 293 L 686 283 L 684 281 L 683 278 L 680 274 L 677 270 L 671 263 L 669 261 L 661 254 L 657 251 L 654 249 L 651 248 L 649 246 L 637 240 L 634 239 L 631 238 L 628 237 L 624 236 L 620 235 L 614 234 L 604 233 L 432 232 L 432 158 L 435 155 L 439 153 L 444 149 L 449 144 L 453 139 L 455 136 L 457 133 L 461 125 L 462 122 L 463 119 L 464 116 L 465 111 L 466 103 L 466 98 L 465 89 L 464 84 L 463 80 L 462 77 L 460 74 L 460 72 L 458 68 L 456 66 L 455 63 L 453 60 L 449 55 L 444 50 L 439 46 L 436 44 L 433 42 L 425 38 L 422 37 L 419 36 L 416 35 L 412 34 L 406 33 Z M 321 299 L 478 302 L 447 365 L 445 367 L 354 367 L 352 365 L 321 302 Z M 195 299 L 245 299 L 247 301 L 296 400 L 298 403 L 301 407 L 307 414 L 313 419 L 317 422 L 320 423 L 322 425 L 326 427 L 329 428 L 332 429 L 335 430 L 338 431 L 343 432 L 456 432 L 461 431 L 464 430 L 467 429 L 470 428 L 473 427 L 477 425 L 480 423 L 483 421 L 486 419 L 498 407 L 501 403 L 503 400 L 552 301 L 554 299 L 604 299 L 609 300 L 612 301 L 616 303 L 619 305 L 627 313 L 629 316 L 631 320 L 632 323 L 633 326 L 633 673 L 632 677 L 628 685 L 618 695 L 612 698 L 609 699 L 606 700 L 193 700 L 190 699 L 187 698 L 181 695 L 171 685 L 167 677 L 166 673 L 166 326 L 167 322 L 171 314 L 180 305 L 183 303 L 187 301 L 190 300 Z M 495 500 L 490 501 L 487 502 L 483 504 L 480 506 L 473 513 L 471 516 L 468 522 L 467 526 L 467 540 L 468 543 L 469 546 L 471 550 L 473 553 L 479 559 L 482 561 L 486 563 L 489 564 L 492 565 L 497 566 L 502 566 L 507 565 L 510 564 L 513 563 L 517 561 L 520 559 L 526 553 L 528 550 L 530 546 L 531 543 L 532 540 L 532 526 L 531 523 L 530 520 L 528 516 L 526 513 L 519 506 L 516 504 L 512 502 L 509 501 L 504 500 Z M 295 500 L 290 501 L 287 502 L 283 504 L 280 506 L 273 513 L 271 516 L 268 522 L 267 526 L 267 540 L 268 543 L 269 546 L 271 550 L 273 553 L 279 559 L 282 561 L 286 563 L 289 564 L 292 565 L 297 566 L 302 566 L 307 565 L 310 564 L 313 563 L 317 561 L 320 559 L 326 553 L 328 550 L 330 546 L 331 543 L 332 540 L 332 526 L 331 523 L 330 520 L 328 516 L 326 513 L 319 506 L 316 504 L 312 502 L 309 501 L 304 500 Z" /></svg>`;

const USER_AVATAR_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;

function appendMessage(text, isUser = false, isTyping = false) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
  if (isTyping) msgDiv.id = 'typingIndicator';
  
  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.innerHTML = isUser ? USER_AVATAR_SVG : ROBOT_AVATAR_SVG;
  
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

function getSenderInitials(sender) {
  const clean = (sender || '').replace(/<.*>/, '').replace(/["']/g, '').trim();
  const parts = clean.split(' ').filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase() || 'EM';
}

// Caricamento LIVE di Gmail
async function caricaEmail(force = false) {
  const container = document.getElementById('emailContainer');
  const refreshBtn = document.querySelector('#tab-email .icon-refresh-btn');
  if (!container) return;
  
  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (force || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Sincronizzazione messaggi di posta...</span></div>';
  }
  
  try {
    const url = `/api/emails${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.email-item')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Server temporaneamente occupato. Riprova tra poco.</span></div>';
      }
      return;
    }
    const data = await res.json();
    
    if (!data.emails || data.emails.length === 0) {
      container.innerHTML = '<div class="empty-state-box"><h4>Nessun messaggio trovato</h4><p>Non ci sono nuove email recenti nell\'account collegato.</p></div>';
      return;
    }
    
    container.innerHTML = data.emails.map(em => `
      <div class="email-item" onclick="toggleEmailDetail(this, '${em.id}')">
        <div class="email-header">
          <div class="email-sender-wrap">
            <span class="sender-initials">${getSenderInitials(em.sender)}</span>
            <span class="email-sender">${em.sender.replace(/<.*>/, '').replace(/["']/g, '').trim()}</span>
          </div>
          <span class="email-time">${em.date.split(' ').slice(1, 4).join(' ')}</span>
        </div>
        <div class="email-subject">${em.subject}</div>
        <div class="email-snippet">${em.snippet}</div>
        <div class="email-full-body" id="body-${em.id}">Caricamento del testo del messaggio...</div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.email-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Impossibile completare la lettura dei messaggi: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

async function toggleEmailDetail(el, msgId) {
  el.classList.toggle('open');
  const bodyEl = document.getElementById('body-' + msgId);
  if (el.classList.contains('open') && bodyEl && bodyEl.textContent === 'Caricamento del testo del messaggio...') {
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
      bodyEl.textContent = 'Errore nel recupero del testo del messaggio.';
    }
  }
}

// =======================================================
// GESTIONE CARTELLA VIA-WEB (DOWNLOAD DIRETTO CLOUD)
// =======================================================

function getFileIcon(filename) {
  const lower = (filename || '').toLowerCase();
  if (lower.endsWith('.pdf')) return '<span class="file-badge file-badge-pdf">PDF</span>';
  if (lower.endsWith('.docx') || lower.endsWith('.doc')) return '<span class="file-badge file-badge-doc">DOC</span>';
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || lower.endsWith('.csv')) return '<span class="file-badge file-badge-xls">XLS</span>';
  if (lower.endsWith('.pptx') || lower.endsWith('.ppt')) return '<span class="file-badge file-badge-ppt">PPT</span>';
  if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.webp') || lower.endsWith('.svg')) return '<span class="file-badge file-badge-img">IMG</span>';
  if (lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov')) return '<span class="file-badge file-badge-video">MP4</span>';
  if (lower.endsWith('.mp3') || lower.endsWith('.wav')) return '<span class="file-badge file-badge-audio">AUD</span>';
  if (lower.endsWith('.py') || lower.endsWith('.json') || lower.endsWith('.md') || lower.endsWith('.txt')) return '<span class="file-badge file-badge-txt">TXT</span>';
  return '<span class="file-badge file-badge-generic">FILE</span>';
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
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Lettura archivio documenti in corso...</span></div>';
  }
  
  try {
    const url = `/api/files${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.viaweb-item')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Server temporaneamente occupato. Riprova tra poco.</span></div>';
      }
      return;
    }
    const data = await res.json();
    
    if (!data.files || data.files.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <h4>Archivio documenti vuoto</h4>
          <p>Non sono presenti file nella cartella. Puoi caricare nuovi documenti tramite il pulsante in alto.</p>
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
            <div class="viaweb-size">${fl.size} • Disponibile per consultazione e download</div>
          </div>
        </div>
        <div class="viaweb-actions">
          <button class="preview-btn" onclick="apriAnteprimaFile('${fl.download_url}', '${fl.name.replace(/'/g, "\\'")}', '${fl.mimeType || ''}')">
            Anteprima
          </button>
          <button class="download-btn" onclick="avviaDownloadFile('${fl.download_url}', '${fl.name.replace(/'/g, "\\'")}')">
            Scarica
          </button>
          ${fl.can_delete ? `
          <button class="delete-file-btn" onclick="eliminaFileCaricato('${fl.id}', '${fl.name.replace(/'/g, "\\'")}')" title="Rimuovi questo file">
            Elimina
          </button>
          ` : ''}
          <button class="ask-gemini-file-btn" onclick="sendSuggestion('Analizza e riassumi i punti salienti del documento ${fl.name}')">
            Analizza con assistente
          </button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.viaweb-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Impossibile completare la lettura dei file: ${err.message}</span></div>`;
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
      if (msgEl) msgEl.textContent = `"${file.name}" caricato correttamente nell'archivio.`;
      setTimeout(() => {
        if (modal) modal.style.display = 'none';
        caricaFileViaWeb(true);
      }, 1000);
    } else {
      alert("Errore upload: " + (data.error || "Impossibile completare il caricamento del file."));
      if (modal) modal.style.display = 'none';
    }
  } catch (err) {
    alert("Errore durante il caricamento: " + err.message);
    if (modal) modal.style.display = 'none';
  } finally {
    input.value = '';
    setTimeout(() => {
      if (titleEl) titleEl.textContent = "Download in corso";
      if (msgEl) msgEl.textContent = "Recupero del file dall'archivio Google Drive...";
    }, 1500);
  }
}

async function eliminaFileCaricato(fileId, filename) {
  if (!confirm(`Confermi di voler rimuovere definitivamente "${filename}" dall'archivio?`)) {
    return;
  }

  const modal = document.getElementById('downloadModal');
  const titleEl = modal ? modal.querySelector('.download-modal-title') : null;
  const msgEl = modal ? modal.querySelector('.download-modal-msg') : null;

  if (titleEl) titleEl.textContent = "Rimozione file";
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
      if (msgEl) msgEl.textContent = `"${filename}" rimosso correttamente.`;
      setTimeout(() => {
        if (modal) modal.style.display = 'none';
        caricaFileViaWeb(true);
      }, 1000);
    } else {
      alert("Errore: " + (data.error || "Impossibile rimuovere il file."));
      if (modal) modal.style.display = 'none';
    }
  } catch (err) {
    alert("Errore durante la rimozione: " + err.message);
    if (modal) modal.style.display = 'none';
  } finally {
    setTimeout(() => {
      if (titleEl) titleEl.textContent = "Download in corso";
      if (msgEl) msgEl.textContent = "Recupero del file dall'archivio Google Drive...";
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
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Recupero impegni da Google Calendar...</span></div>';
  }

  try {
    const url = `/api/calendar${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.calendar-card')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Server temporaneamente occupato. Riprova tra poco.</span></div>';
      }
      return;
    }
    const data = await res.json();

    if (!data.connected && (!data.events || data.events.length === 0)) {
      container.innerHTML = `
        <div class="empty-state-box">
          <h4>Google Calendar in attesa di sincronizzazione</h4>
          <p>La connessione con Google Calendar non è ancora attiva. Gli impegni appariranno qui automaticamente una volta completata l'autorizzazione.</p>
        </div>
      `;
      return;
    }

    if (!data.events || data.events.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <h4>Nessun evento in programma</h4>
          <p>Non ci sono appuntamenti o lezioni registrate nei prossimi giorni nel calendario associato.</p>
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
            <span class="calendar-time">${ev.start_time}</span>
          </div>
          <div class="calendar-title">${ev.summary}</div>
          ${ev.location ? `<div class="calendar-location">${ev.location}</div>` : ''}
          ${ev.description ? `<div class="calendar-desc">${ev.description}</div>` : ''}
        </div>
      `;
    }).join('');
  } catch (err) {
    if (!container.querySelector('.calendar-card')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif" alt="Caricamento" class="spinner-gif"><span>Impossibile completare la lettura del calendario: ${err.message}</span></div>`;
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

// =======================================================
// GESTIONE BANNER INFORMATIVO TOP (IA DISCLAIMER)
// =======================================================

function mostraInfoAiBanner() {
  const banner = document.getElementById('aiTopInfoBanner');
  if (banner) {
    banner.style.display = 'flex';
    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    clearTimeout(window._aiBannerTimeout);
    window._aiBannerTimeout = setTimeout(() => {
      if (banner) banner.style.display = 'none';
    }, 8000);
  }
}

function chiudiInfoAiBanner() {
  const banner = document.getElementById('aiTopInfoBanner');
  if (banner) banner.style.display = 'none';
}

// Avvio applicazione
controllaStatoPin();
avviaMenuQuiz();
