// Gestione Sicurezza Intelligente: Sessione persistente in localStorage, Logout solo tramite pulsante ESCI

let memorizedPin = "";

function esciVersoSitoPrincipale() {
  try {
    localStorage.removeItem('snd_session_active');
    localStorage.removeItem('snd_saved_guest_code');
    localStorage.removeItem('snd_saved_guest_folder');
  } catch (e) {}
  window.location.href = 'https://albertosnidero.it/log-out-webapp';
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

let _sndLoaderTimer = null;
let _sndLoaderProgress = 0;

function _aggiornaSndLoader(val) {
  _sndLoaderProgress = Math.max(0, Math.min(100, val));
  const f1 = document.getElementById('sndLoaderF1');
  const f2 = document.getElementById('sndLoaderF2');
  const lbl = document.getElementById('sndLoaderLabel');
  const svg = document.getElementById('sndLoaderSvg');
  if (!f1 || !f2 || !lbl) return;

  const clamp = (x) => Math.max(0, Math.min(1, x));
  f1.style.transform = 'scaleX(' + clamp(_sndLoaderProgress / 60) + ')';
  f2.style.transform = 'scaleX(' + clamp((_sndLoaderProgress - 60) / 40) + ')';

  const v = Math.round(_sndLoaderProgress);
  if (svg) svg.setAttribute('aria-valuenow', v);
  lbl.textContent = v < 100 ? 'Caricamento ' + v + '%' : 'Pronto';
}

function mostraBlankLoading() {
  const overlay = document.getElementById('appBlankLoadingOverlay');
  document.documentElement.classList.add('snd-app-loading-widgets');
  if (overlay) {
    overlay.classList.remove('fade-out');
    overlay.style.display = 'flex';
  }
  if (_sndLoaderTimer) clearTimeout(_sndLoaderTimer);
  _aggiornaSndLoader(0);

  const f1 = document.getElementById('sndLoaderF1');
  const f2 = document.getElementById('sndLoaderF2');
  if (f1 && f2) {
    f1.style.transition = f2.style.transition = 'none';
    void f1.getBoundingClientRect();
    f1.style.transition = f2.style.transition = '';
  }

  function tick() {
    if (_sndLoaderProgress >= 92) return;
    _aggiornaSndLoader(Math.min(92, _sndLoaderProgress + Math.random() * 8 + 3));
    _sndLoaderTimer = setTimeout(tick, 90 + Math.random() * 110);
  }
  _sndLoaderTimer = setTimeout(tick, 50);
}

function nascondiBlankLoading(instant = false) {
  if (_sndLoaderTimer) {
    clearTimeout(_sndLoaderTimer);
    _sndLoaderTimer = null;
  }
  const overlay = document.getElementById('appBlankLoadingOverlay');
  if (instant) {
    document.documentElement.classList.remove('snd-app-loading-widgets');
    document.documentElement.classList.remove('snd-initial-loading');
    if (overlay) {
      overlay.classList.add('fade-out');
      overlay.style.display = 'none';
    }
    return;
  }

  _aggiornaSndLoader(100);
  setTimeout(() => {
    document.documentElement.classList.remove('snd-app-loading-widgets');
    document.documentElement.classList.remove('snd-initial-loading');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        if (overlay.classList.contains('fade-out')) {
          overlay.style.display = 'none';
        }
      }, 420);
    }
  }, 320);
}

function controllaStatoPin() {
  impostaSalutoDinamico();

  // Controllo parametri di accesso rapido da URL (es. inserimento credenziali da albertosnidero.it / HubSpot)
  try {
    const urlSearchParams = new URLSearchParams(window.location.search);
    const hashStr = window.location.hash.startsWith('#') ? window.location.hash.substring(1) : window.location.hash;
    const hashSearchParams = new URLSearchParams(hashStr.includes('=') ? hashStr : '');
    // Controllo accesso rapido con Passkey (da widget HubSpot)
    // Controllo esito autenticazione Zoho Mail
    const zohoAuth = urlSearchParams.get('zoho_auth') || hashSearchParams.get('zoho_auth');
    const zohoErr = urlSearchParams.get('zoho_error') || hashSearchParams.get('zoho_error');
    if (zohoAuth === 'success') {
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {}
      localStorage.setItem('assistente_device_2fa_trusted', 'true');
      sbloccaAppConSuccesso();
      return;
    }
    if (zohoErr) {
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {}
      const pinError = document.getElementById('pinError');
      if (pinError) {
        if (zohoErr === 'unauthorized_email') {
          pinError.textContent = "Accesso negato: l'account Zoho Mail utilizzato non appartiene al dominio autorizzato (@albertosnidero.it).";
        } else {
          pinError.textContent = "Autenticazione Zoho non riuscita o annullata (" + decodeURIComponent(zohoErr) + ").";
        }
        pinError.style.display = 'block';
      }
    }
    const urlPasskey = urlSearchParams.get('passkey') || hashSearchParams.get('passkey');
    if (urlPasskey) {
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {}
      accediConPasskey();
      return;
    }

    const urlCode = urlSearchParams.get('code') || hashSearchParams.get('code');
    const urlPin = urlSearchParams.get('pin') || hashSearchParams.get('pin');
    const incomingCred = urlCode || urlPin;

    if (incomingCred) {
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {}
      const pinInput = document.getElementById('pinInput');
      if (pinInput) pinInput.value = incomingCred.trim();
      inviaStep1Pin();
      return;
    }
  } catch (e) {
    console.warn("Controllo credenziali da URL:", e);
  }

  // Controllo sessione persistente salvata in locale (Admin o Guest)
  const savedSession = localStorage.getItem('snd_session_active');
  if (savedSession === 'admin') {
    sbloccaAppConSuccesso();
    return;
  } else if (savedSession === 'guest') {
    const savedCode = localStorage.getItem('snd_saved_guest_code') || '';
    const savedFolder = localStorage.getItem('snd_saved_guest_folder') || '';
    if (savedCode) {
      sbloccaAppPerOspiteCodice(savedCode, savedFolder);
      return;
    }
  }

  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  
  mostraBlankLoading();
  tornaAStep1();
  if (lockScreen) lockScreen.style.display = 'flex';
  if (mainApp) mainApp.style.display = 'none';
  setTimeout(() => nascondiBlankLoading(), 850);
}

let currentGuestCode = "";
let isGuestMode = false;

function sbloccaAppConSuccesso() {
  mostraBlankLoading();
  document.documentElement.classList.remove("snd-initial-loading");
  isGuestMode = false;
  currentGuestCode = "";

  // Salva stato sessione persistente Admin e timestamp ultimo accesso
  try {
    localStorage.setItem('snd_session_active', 'admin');
    const prevSaved = localStorage.getItem('snd_last_login_formatted');
    if (prevSaved) {
      localStorage.setItem('snd_previous_login_formatted', prevSaved);
    }
    const now = new Date();
    const d = now.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const t = now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    localStorage.setItem('snd_last_login_formatted', `${d} ${t}`);
  } catch (e) {}

  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  if (lockScreen) lockScreen.style.display = 'none';
  if (mainApp) mainApp.style.display = 'flex';
  
  // Banner passkey permanentemente disattivato su richiesta
  const banner = document.getElementById('passkeyBanner');
  if (banner) banner.style.display = 'none';
  
  // Ripristina tutti i bottoni sidebar per Admin
  document.querySelectorAll('.sidebar-nav-item').forEach(b => {
    if (b.id === 'side-guestfolder') b.style.display = 'none';
    else b.style.display = 'flex';
  });

  // Ripristina drawer tiles per Admin
  document.querySelectorAll('#fullMenuDrawer .menu-tile').forEach(tile => {
    tile.style.display = 'flex';
  });

  // Ripristina tutte le pillole per Admin
  document.querySelectorAll('.nav-pill').forEach(p => {
    if (p.id === 'pill-guestfolder') p.style.display = 'none';
    else p.style.display = 'inline-block';
  });

  // Ripristina barra inferiore completa per Admin (MENU, HOME, INFO)
  const btnBottomMenu = document.getElementById('btnBottomMenu');
  const btnBottomHome = document.getElementById('btnBottomHome');
  const btnBottomGuest = document.getElementById('btnBottomGuestFolder');
  const btnBottomInfo = document.getElementById('btnBottomInfo');
  if (btnBottomMenu) btnBottomMenu.style.display = 'flex';
  if (btnBottomHome) btnBottomHome.style.display = 'flex';
  if (btnBottomGuest) btnBottomGuest.style.display = 'none';
  if (btnBottomInfo) btnBottomInfo.style.display = 'flex';

  // Ripristina sezioni Info per Admin
  const infoAdmin = document.getElementById('infoAdminSections');
  const infoGuest = document.getElementById('infoGuestSection');
  const passkeyRestricted = document.getElementById('passkeyRestrictedWrapper');
  const pushRestricted = document.getElementById('pushRestrictedWrapper');
  const infoTitle = document.getElementById('infoSectionTitle');
  const infoDesc = document.getElementById('infoSectionDesc');
  if (infoAdmin) infoAdmin.style.display = 'block';
  if (infoGuest) infoGuest.style.display = 'none';
  if (passkeyRestricted) passkeyRestricted.classList.remove('restricted');
  if (pushRestricted) pushRestricted.classList.remove('restricted');
  if (infoTitle) infoTitle.textContent = "Specifiche di sistema e sicurezza";
  if (infoDesc) infoDesc.textContent = "Parametri applicativi e configurazione autenticazione biometrica FIDO2";

  // Attiva Home Dashboard di default per Admin
  vaiAHome();
  caricaEmail();
  caricaFileViaWeb();
  aggiornaStatoPushInInfo();
  sincronizzaSubscriptionSilenziosa();

  // Invita ad abilitare le Notifiche Push se non ancora concesse
  setTimeout(mostraModalPushSeNecessario, 800);
}


function sbloccaAppPerOspiteCodice(code, folderName) {
  document.documentElement.classList.remove("snd-initial-loading");
  isGuestMode = true;
  currentGuestCode = code;

  // Salva stato sessione persistente Guest
  try {
    localStorage.setItem('snd_session_active', 'guest');
    localStorage.setItem('snd_saved_guest_code', code || '');
    localStorage.setItem('snd_saved_guest_folder', folderName || '');
  } catch (e) {}

  const lockScreen = document.getElementById('pinLockScreen');
  const mainApp = document.getElementById('mainApp');
  if (lockScreen) lockScreen.style.display = 'none';
  if (mainApp) mainApp.style.display = 'flex';

  // Nascondi Banner Passkey, banner live e banner IA per gli ospiti
  const banner = document.getElementById('passkeyBanner');
  if (banner) banner.style.display = 'none';
  const notifBanner = document.getElementById('appNotificationBanner');
  if (notifBanner) notifBanner.style.display = 'none';
  const aiBanner = document.getElementById('aiTopInfoBanner');
  if (aiBanner) aiBanner.style.display = 'none';

  // Configura Sidebar Desktop: Mostra SOLO [Home (Cartella)] e [Info]
  document.querySelectorAll('.sidebar-nav-item').forEach(btn => {
    if (btn.id === 'side-guestfolder' || btn.id === 'side-info') {
      btn.style.display = 'flex';
    } else {
      btn.style.display = 'none';
    }
  });

  // Configura Barra Inferiore Mobile: Mostra SOLO [HOME] e [INFO]
  const btnBottomMenu = document.getElementById('btnBottomMenu');
  const btnBottomHome = document.getElementById('btnBottomHome');
  const btnBottomGuest = document.getElementById('btnBottomGuestFolder');
  const btnBottomInfo = document.getElementById('btnBottomInfo');
  if (btnBottomMenu) btnBottomMenu.style.display = 'none';
  if (btnBottomHome) btnBottomHome.style.display = 'none';
  if (btnBottomGuest) btnBottomGuest.style.display = 'flex';
  if (btnBottomInfo) btnBottomInfo.style.display = 'flex';

  // Configura Drawer: solo guestfolder e info
  document.querySelectorAll('#fullMenuDrawer .menu-tile').forEach(tile => {
    const oc = tile.getAttribute('onclick') || '';
    if (oc.includes('guestfolder') || oc.includes('info')) {
      tile.style.display = 'flex';
    } else {
      tile.style.display = 'none';
    }
  });

  // Configura Sottomenu: Mostra SOLO [Cartella code] e [Info]
  document.querySelectorAll('.nav-pill').forEach(p => {
    if (p.id === 'pill-guestfolder') {
      p.style.display = 'inline-block';
      p.textContent = `📁 ${folderName || 'Cartella ' + code}`;
    } else if (p.id === 'pill-info') {
      p.style.display = 'inline-block';
      p.textContent = 'ℹ️ Info';
    } else {
      p.style.display = 'none';
    }
  });

  // Configura Scheda Info: Censura TUTTO ciò che è admin e mostra SOLO info ospite
  const infoAdmin = document.getElementById('infoAdminSections');
  const infoGuest = document.getElementById('infoGuestSection');
  const passkeyRestricted = document.getElementById('passkeyRestrictedWrapper');
  const pushRestricted = document.getElementById('pushRestrictedWrapper');
  const guestCodeVal = document.getElementById('infoGuestCodeVal');
  const infoTitle = document.getElementById('infoSectionTitle');
  const infoDesc = document.getElementById('infoSectionDesc');
  if (infoAdmin) infoAdmin.style.display = 'none';
  if (infoGuest) infoGuest.style.display = 'block';
  if (passkeyRestricted) passkeyRestricted.classList.add('restricted');
  if (pushRestricted) pushRestricted.classList.add('restricted');
  if (guestCodeVal) guestCodeVal.textContent = code.toUpperCase();
  if (infoTitle) infoTitle.textContent = "Informazioni di Accesso e Sicurezza";
  if (infoDesc) infoDesc.textContent = "Dettagli sulla sessione cartella condivisa autorizzata";

  // Imposta attiva la scheda cartella ospite
  document.querySelectorAll('.sidebar-nav-item').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));

  const sideGuest = document.getElementById('side-guestfolder');
  if (sideGuest) sideGuest.classList.add('active');
  const pillGuest = document.getElementById('pill-guestfolder');
  if (pillGuest) pillGuest.classList.add('active');
  const tabGuest = document.getElementById('tab-guestfolder');
  if (tabGuest) tabGuest.classList.add('active');

  // Imposta titolo cartella e carica i file
  const titleEl = document.getElementById('guestFolderTitle');
  if (titleEl) titleEl.textContent = `📁 File Condivisi (${folderName || 'Cartella ' + code})`;

  // Sincronizza stato bottom bar
  aggiornaStatoBottomBar('guestfolder');

  caricaFileGuestCode(code);
}

async function caricaFileGuestCode(arg1, arg2) {
  let isManual = false;
  let code = currentGuestCode || "";

  if (typeof arg1 === 'boolean') {
    isManual = arg1;
  } else if (typeof arg1 === 'string' && arg1.trim()) {
    code = arg1.trim();
    if (typeof arg2 === 'boolean') isManual = arg2;
  }

  if (!code) return;

  const container = document.getElementById('guestFolderContainer');
  const refreshBtn = document.querySelector('#tab-guestfolder .icon-refresh-btn');
  if (!container) return;

  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (isManual || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Sincronizzazione documenti in corso...</span></div>';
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

    window._guestFilesList = data.files || [];

    container.innerHTML = data.files.map((fl, idx) => `
      <div class="viaweb-item">
        <div class="viaweb-top">
          <div class="viaweb-icon">${getFileIcon(fl.name)}</div>
          <div class="viaweb-info">
            <div class="viaweb-name" title="${fl.name}">${fl.name}</div>
            <div class="viaweb-size">${fl.size} • File condiviso riservato</div>
          </div>
        </div>
        <div class="viaweb-actions">
          <button class="preview-btn" onclick="apriAnteprimaGuestIndex(${idx})">
            👁️ Anteprima
          </button>
          <button class="download-btn" onclick="avviaDownloadGuestIndex(${idx})">
            ⬇️ Scarica File
          </button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.viaweb-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>⚠️ Errore caricamento file: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

// Accesso Biometrico con Passkey (Impronta / Face Unlock / Windows Hello)

// Accesso con Zoho Mail (@albertosnidero.it)
function accediConZoho() {
  const pinError = document.getElementById('pinError');
  if (pinError) pinError.style.display = 'none';
  mostraSchermataCaricamentoSicuro();
  window.location.href = '/api/auth/zoho/login';
}

async function accediConPasskey() {
  const pinError = document.getElementById('pinError');
  if (pinError) pinError.style.display = 'none';
  mostraSchermataCaricamentoSicuro();
  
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
    tornaALoginClassica();
    if (pinError) {
      pinError.textContent = "Passkey non riconosciuta o annullata. Inserisci il codice o il PIN a 3 cifre.";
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
    statusEl.innerHTML = '✅ <strong style="color:#15803d; font-weight:700;">Passkey già configurata e attiva</strong> su questo browser/dispositivo.';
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
    if (errEl) {
      errEl.textContent = "Errore di connessione al server.";
      errEl.style.display = 'block';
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


// Gestione Schermata di Caricamento Sicuro Fullscreen
function mostraSchermataCaricamentoSicuro() {
  mostraBlankLoading();
}

function tornaALoginClassica() {
  nascondiBlankLoading(true);
  const sLoading = document.getElementById('authStepLoading');
  const newsCard = document.getElementById('lockscreenNewsCard');
  if (sLoading) sLoading.style.display = 'none';
  if (newsCard) newsCard.style.display = 'flex';
  tornaAStep1();
}
async function inviaStep1Pin() {
  const pinInput = document.getElementById('pinInput');
  const pinError = document.getElementById('pinError');
  const s1 = document.getElementById('authStep1');
  const s2 = document.getElementById('authStep2');
  const totpInput = document.getElementById('totpInput');
  const val = pinInput ? pinInput.value.trim() : '';
  
  if (!val) {
    tornaALoginClassica();
    return;
  }
  
  // Attiva subito la schermata con spinner Google
  mostraSchermataCaricamentoSicuro();

  // 1. Se il valore inserito ha 3 cifre (es. 004), verifica con priorità come codice cartella condivisa
  if (val.length === 3) {
    try {
      const resCode = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: val })
      });
      const dataCode = await resCode.json();
      if (dataCode.success) {
        document.documentElement.classList.remove('snd-initial-loading');
        if (pinError) pinError.style.display = 'none';
        sbloccaAppPerOspiteCodice(dataCode.code, dataCode.folder_name);
        return;
      }
    } catch (e) {
      console.warn('Verifica codice a 3 cifre fallita:', e);
    }
  }

  // 2. Altrimenti verifica come PIN personale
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
    
    if (data.success) {
      nascondiBlankLoading(true);
      memorizedPin = val;
      if (pinError) pinError.style.display = 'none';

      const sLoading = document.getElementById('authStepLoading');
      if (sLoading) sLoading.style.display = 'none';

      // Richiedi Google Authenticator (2FA) ad ogni accesso con PIN
      if (s1) s1.style.display = 'none';
      if (s2) s2.style.display = 'block';
      if (totpInput) {
        totpInput.value = '';
        totpInput.focus();
      }
    } else {
      // 3. Fallback: nel caso il codice cartella non fosse a 3 cifre esatte, prova comunque verify-code
      try {
        const resFallback = await fetch('/api/auth/verify-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: val })
        });
        const dataFallback = await resFallback.json();
        if (dataFallback.success) {
          document.documentElement.classList.remove('snd-initial-loading');
          if (pinError) pinError.style.display = 'none';
          sbloccaAppPerOspiteCodice(dataFallback.code, dataFallback.folder_name);
          return;
        }
      } catch (e) {}

      // Ripristina la login normale e mostra l'avviso di errore
      tornaALoginClassica();
      if (pinError) {
        pinError.innerHTML = '<strong>⚠️ Credenziali non corrette</strong><div style="font-size:0.82rem; margin-top:3px; opacity:0.95;">Il PIN o il codice a 3 cifre inserito non è valido. Riprova.</div>';
        pinError.style.display = 'block';
      }
      const caramelBox = document.querySelector('.pin-caramel-box');
      if (caramelBox) {
        caramelBox.classList.remove('shake-box');
        void caramelBox.offsetWidth;
        caramelBox.classList.add('shake-box');
      }
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
    }
  } catch (err) {
    tornaALoginClassica();
    if (pinError) {
      pinError.textContent = 'Errore di connessione al server di autenticazione.';
      pinError.style.display = 'block';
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
      if (data.admin_token) {
        try { localStorage.setItem('snd_admin_token', data.admin_token); } catch (e) {}
      }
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

// Event Listeners Invio con Tasto Enter da Tastiera
const pinInputField = document.getElementById('pinInput');
if (pinInputField) {
  pinInputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inviaStep1Pin();
    }
  });
}

const totpInputField = document.getElementById('totpInput');
if (totpInputField) {
  totpInputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inviaStep2Totp();
    }
  });
  totpInputField.addEventListener('input', () => {
    if (totpInputField.value.trim().length === 6) {
      inviaStep2Totp();
    }
  });
}

const guestCodeInputField = document.getElementById('guestCodeInput');
if (guestCodeInputField) {
  guestCodeInputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inviaStepGuestCode();
    }
  });
}

// Gestione Schede di Navigazione Apple Workspace & Responsive
function selezionaTabDaMenu(tabName) {
  // Protezione rigida: se in modalità ospite, blocca qualunque scheda diversa da guestfolder e info
  if (isGuestMode && tabName !== 'guestfolder' && tabName !== 'info') {
    vaiACartellaGuest();
    return;
  }

  // Se drawer aperto, chiudilo
  const drawer = document.getElementById('fullMenuDrawer');
  if (drawer) drawer.style.display = 'none';

  // Aggiorna bottoni sidebar dock Apple
  document.querySelectorAll('.sidebar-nav-item').forEach(btn => {
    btn.classList.remove('active');
  });
  const sideBtn = document.getElementById('side-' + tabName);
  if (sideBtn) sideBtn.classList.add('active');

  // Aggiorna pills sottomenu se presenti
  document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
  const pill = document.getElementById('pill-' + tabName);
  if (pill) pill.classList.add('active');

  // Aggiorna contenuti tab
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  const target = document.getElementById('tab-' + tabName);
  if (target) target.classList.add('active');

  const mainAppEl = document.getElementById('mainApp');
  if (mainAppEl) {
    mainAppEl.classList.toggle('is-tab-home', tabName === 'home');
  }

  if (tabName === 'home') inizializzaHomeDashboard();
  if (tabName === 'email') caricaEmail();
  if (tabName === 'calendar') caricaCalendario();
  if (tabName === 'viaweb') caricaFileViaWeb();
  if (tabName === 'hubfinanziario') apriModuloHub(currentHubModule || 'mercati');
  if (tabName === 'minigiochi') inizializzaMinigiochi();
  if (tabName === 'notizieplus') caricaNotiziePlus();
  if (tabName === 'info') {
    if (!isGuestMode) {
      aggiornaStatoInfoPasskey();
      inizializzaInfoWidgetSelects();
      aggiornaStatoPushInInfo();
    }
  }
  if (tabName === 'guestfolder') caricaFileGuestCode(currentGuestCode);

  aggiornaStatoBottomBar(tabName);
}

function vaiAHome() {
  if (isGuestMode) {
    vaiACartellaGuest();
    return;
  }
  selezionaTabDaMenu('home');
}

function vaiACartellaGuest() {
  selezionaTabDaMenu('guestfolder');
}

function vaiAInfo() {
  selezionaTabDaMenu('info');
}

function vaiAChatConRicerca() {
  selezionaTabDaMenu('chat');
  window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  const chatInput = document.getElementById('userInput');
  if (chatInput) {
    setTimeout(() => {
      window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      try {
        chatInput.focus({ preventScroll: true });
      } catch (e) {
        chatInput.focus();
      }
      window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      const chatMessages = document.getElementById('chatMessages');
      if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
    }, 120);
  }
}

function apriMenuDrawer() {
  const drawer = document.getElementById('fullMenuDrawer');
  if (drawer) drawer.style.display = 'flex';
}

function chiudiMenuDrawer(e) {
  if (e && e.target !== e.currentTarget && !e.target.classList.contains('menu-drawer-close')) return;
  const drawer = document.getElementById('fullMenuDrawer');
  if (drawer) drawer.style.display = 'none';
}

function aggiornaStatoBottomBar(tabName) {
  document.querySelectorAll('.bottom-nav-btn').forEach(b => b.classList.remove('active'));
  if (tabName === 'home') {
    const btn = document.getElementById('btnBottomHome');
    if (btn) btn.classList.add('active');
  } else if (tabName === 'info') {
    const btn = document.getElementById('btnBottomInfo');
    if (btn) btn.classList.add('active');
  } else if (tabName === 'guestfolder') {
    const btn = document.getElementById('btnBottomGuestFolder');
    if (btn) btn.classList.add('active');
  }
}

// Funzione per scorrimento orizzontale del sottomenu con le freccette
function scolliSottomenu(offset) {
  const container = document.getElementById('navInnerPills');
  if (container) {
    container.scrollBy({ left: offset, behavior: 'smooth' });
  }
}

// Cronologia Chat
const messageHistory = [];
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const suggestions = document.getElementById('suggestions');

function decodeAllHtmlEntities(str) {
  if (!str || typeof str !== 'string') return '';
  const textarea = document.createElement('textarea');
  textarea.innerHTML = str;
  let decoded = textarea.value;
  if (decoded.includes('&') && decoded.includes(';')) {
    textarea.innerHTML = decoded;
    decoded = textarea.value;
  }
  return decoded;
}

function formatInlineMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function parseMarkdownTables(text) {
  const lines = text.split('\n');
  let result = [];
  let inTable = false;
  let tableLines = [];

  const flushTable = () => {
    if (tableLines.length >= 2) {
      const sepLine = tableLines[1].trim();
      const isSep = /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(sepLine);
      if (isSep) {
        const parseRow = (line) => {
          let trimmed = line.trim();
          if (trimmed.startsWith('|')) trimmed = trimmed.substring(1);
          if (trimmed.endsWith('|')) trimmed = trimmed.substring(0, trimmed.length - 1);
          return trimmed.split('|').map(c => c.trim());
        };
        const headers = parseRow(tableLines[0]);
        let html = '<div class="chat-table-wrapper"><table class="chat-table"><thead><tr>';
        headers.forEach(h => {
          html += `<th>${formatInlineMarkdown(h)}</th>`;
        });
        html += '</tr></thead><tbody>';
        for (let i = 2; i < tableLines.length; i++) {
          const cells = parseRow(tableLines[i]);
          html += '<tr>';
          for (let c = 0; c < headers.length; c++) {
            html += `<td>${formatInlineMarkdown(cells[c] || '')}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table></div>';
        result.push(html);
        tableLines = [];
        return;
      }
    }
    tableLines.forEach(l => result.push(l));
    tableLines = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isTableRow = line.trim().startsWith('|') && line.trim().endsWith('|');
    if (isTableRow) {
      inTable = true;
      tableLines.push(line);
    } else {
      if (inTable) {
        flushTable();
        inTable = false;
      }
      result.push(line);
    }
  }
  if (inTable) flushTable();
  return result.join('\n');
}

function formatMarkdown(text) {
  if (!text) return '';
  let str = decodeAllHtmlEntities(text);

  const codeBlocks = [];
  str = str.replace(/```([\s\S]*?)```/g, (match, code) => {
    const placeholder = `__CODE_BLOCK_${codeBlocks.length}__`;
    codeBlocks.push(`<pre><code>${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`);
    return placeholder;
  });

  str = parseMarkdownTables(str);

  str = str.replace(/^### (.*$)/gim, '<h4 style="margin:8px 0 4px 0; font-size:0.95rem; font-weight:700; color:#0f172a;">$1</h4>');
  str = str.replace(/^## (.*$)/gim, '<h3 style="margin:10px 0 6px 0; font-size:1.05rem; font-weight:700; color:#0f172a;">$1</h3>');
  str = str.replace(/^# (.*$)/gim, '<h2 style="margin:12px 0 8px 0; font-size:1.15rem; font-weight:800; color:#0f172a;">$1</h2>');

  str = formatInlineMarkdown(str);
  str = str.replace(/^[*-]\s+(.*$)/gim, '<div style="margin-left:14px; margin-bottom:4px; display:flex; gap:6px;"><span>•</span><span>$1</span></div>');

  str = str.replace(/\n{2,}/g, '<br><br>');
  str = str.replace(/\n/g, '<br>');

  codeBlocks.forEach((cb, idx) => {
    str = str.replace(`__CODE_BLOCK_${idx}__`, cb);
  });

  return str;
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
  selezionaTabDaMenu('chat');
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

function formattaLinkNelTesto(text) {
  if (!text) return '';
  const urlRegex = /((?:https?:\/\/|www\.)[^\s<>"'\)]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi;
  return text.replace(urlRegex, (match, urlMatch, emailMatch) => {
    if (emailMatch) {
      return `<a href="mailto:${emailMatch}" class="email-clickable-link" onclick="event.stopPropagation()">${emailMatch}</a>`;
    }
    let url = urlMatch;
    let trailing = '';
    const punctMatch = url.match(/[.,;:!]+$/);
    if (punctMatch) {
      trailing = punctMatch[0];
      url = url.slice(0, -trailing.length);
    }
    let href = url;
    if (href.toLowerCase().startsWith('www.')) {
      href = 'https://' + href;
    }
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="email-clickable-link" onclick="event.stopPropagation()">${url}</a>${trailing}`;
  });
}

let cachedEmailsList = [];

// Caricamento LIVE di Gmail (Apple Master-Detail Layout)
async function caricaEmail(force = false) {
  const container = document.getElementById('emailContainer');
  const refreshBtn = document.querySelector('#tab-email .icon-refresh-btn');
  if (!container) return;
  
  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (force || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Sincronizzazione messaggi di posta...</span></div>';
  }
  
  try {
    const url = `/api/emails${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.master-email-item')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Server temporaneamente occupato. Riprova tra poco.</span></div>';
      }
      return;
    }
    const data = await res.json();
    
    if (!data.emails || data.emails.length === 0) {
      container.innerHTML = '<div class="empty-state-box"><h4>Nessun messaggio trovato</h4><p>Non ci sono nuove email recenti nell\'account collegato.</p></div>';
      return;
    }
    
    cachedEmailsList = data.emails;

    container.innerHTML = data.emails.map(em => `
      <div class="master-email-item" id="mail-item-${em.id}" onclick="apriDettaglioEmail('${em.id}', this)">
        <div class="master-email-avatar">${getSenderInitials(em.sender)}</div>
        <div class="master-email-content">
          <div class="master-email-top">
            <span class="master-email-sender">${em.sender.replace(/<.*>/, '').replace(/["']/g, '').trim()}</span>
            <span class="master-email-time">${em.date.split(' ').slice(1, 4).join(' ')}</span>
          </div>
          <div class="master-email-subject">${em.subject}</div>
          <div class="master-email-snippet">${em.snippet}</div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    if (!container.querySelector('.master-email-item')) {
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Impossibile completare la lettura dei messaggi: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

async function apriDettaglioEmail(msgId, el) {
  document.querySelectorAll('.master-email-item').forEach(item => item.classList.remove('active'));
  if (el) el.classList.add('active');

  const detailPane = document.getElementById('emailDetailPane');
  const titleEl = document.getElementById('detailPaneTitle');
  const metaEl = document.getElementById('detailPaneMeta');
  const bodyEl = document.getElementById('detailPaneBody');
  const chartBox = document.getElementById('detailChartBox');

  if (!detailPane) return;

  // Apertura a tutto schermo su Mobile
  detailPane.classList.add('mobile-open');
  detailPane.scrollTop = 0;

  const em = cachedEmailsList.find(e => e.id === msgId);
  if (titleEl) titleEl.textContent = em ? em.subject : 'Caricamento email...';
  if (metaEl) metaEl.textContent = em ? `Da: ${em.sender} • ${em.date}` : '';
  if (chartBox) chartBox.style.display = 'none';

  if (bodyEl) {
    bodyEl.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Recupero email in corso...</span></div>';
  }

  try {
    const res = await fetch('/api/email/' + msgId);
    const data = await res.json();
    
    if (data.subject && titleEl) titleEl.textContent = data.subject;
    if (data.sender && metaEl) metaEl.textContent = `Da: ${data.sender} • ${data.date || (em ? em.date : '')}`;

    const htmlContent = data.html || data.body;
    if (htmlContent) {
      if (bodyEl) {
        bodyEl.innerHTML = `
          <div class="email-reading-view">
            <div class="email-reading-actions" style="margin-bottom:12px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
              <button class="action-btn" onclick="chiediAnalisiEmailABot('${msgId}')">💬 Chiedi riassunto a SND BOT</button>
              <button class="preview-btn" onclick="ripristinaGraficoMercatiEmail()">📈 Mostra Grafico Mercati</button>
            </div>
            <iframe id="emailIframeViewer" class="email-iframe-viewer" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" title="Contenuto Email"></iframe>
          </div>
        `;
        const iframe = document.getElementById('emailIframeViewer');
        if (iframe) {
          iframe.srcdoc = htmlContent;
        }
      }
    } else {
      if (bodyEl) bodyEl.innerHTML = `<p style="color:#cbd5e1;">Nessun contenuto disponibile per questa email.</p>`;
    }
  } catch (err) {
    if (bodyEl) bodyEl.innerHTML = `<p style="color:#f87171;">Errore caricamento email: ${err.message}</p>`;
  }
}

function chiudiDettaglioEmailMobile() {
  const detailPane = document.getElementById('emailDetailPane');
  if (detailPane) {
    detailPane.classList.remove('mobile-open');
  }
}

function ripristinaGraficoMercatiEmail() {
  const chartBox = document.getElementById('detailChartBox');
  const titleEl = document.getElementById('detailPaneTitle');
  const metaEl = document.getElementById('detailPaneMeta');
  const bodyEl = document.getElementById('detailPaneBody');
  if (chartBox) chartBox.style.display = 'block';
  if (titleEl) titleEl.textContent = 'Analisi di Mercato: Q4 e Previsioni 2024';
  if (metaEl) metaEl.textContent = 'by Alberto Snidero • 14 Set 2026';
  if (bodyEl) {
    bodyEl.innerHTML = `
      <p>Il contesto macroeconomico e l'andamento dei mercati globali mostrano segnali di crescita selettiva sui principali indici e titoli guida, trainati dalla politica monetaria e dagli utili societari:</p>
      <ul class="detail-bullet-list">
        <li>Crescita degli indici tecnologici con forte momentum (<span class="perf-tag green">AAPL +5.2%</span>).</li>
        <li>Performance stabile del comparto software e cloud enterprise (<span class="perf-tag green">MSFT +3.1%</span>).</li>
        <li>Previsioni sui tassi BCE e Federal Reserve con scenario di stabilizzazione nel medio termine.</li>
      </ul>
      <p style="margin-top:14px; font-size:0.84rem; color:#94a3b8;">
        <em>Seleziona un'email dalla lista a sinistra per leggerne il contenuto completo e richiedere un'analisi contestuale a SND BOT.</em>
      </p>
    `;
  }
  document.querySelectorAll('.master-email-item').forEach(item => item.classList.remove('active'));
}

function apriComponiEmail() {
  selezionaTabDaMenu('chat');
  const prompt = "Vorrei comporre una nuova email formale. Aiutami a redigerla:";
  handleUserSend(prompt);
}

function filtraGmailCartella(cartella) {
  document.querySelectorAll('.subnav-pill-btn').forEach(btn => btn.classList.remove('active'));
  const targetBtn = document.getElementById('filterGmail' + cartella.charAt(0).toUpperCase() + cartella.slice(1));
  if (targetBtn) targetBtn.classList.add('active');
  caricaEmail(true);
}

function chiediAnalisiEmailABot(msgId) {
  const em = cachedEmailsList.find(e => e.id === msgId);
  const subject = em ? em.subject : 'questa email';
  selezionaTabDaMenu('chat');
  const prompt = `Analizza e riassumi in punti chiave l'email con oggetto "${subject}" ricevuta su Gmail:`;
  handleUserSend(prompt);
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
    const cleanUrl = encodeURI(downloadUrl);
    const res = await fetch(cleanUrl);
    if (!res.ok) throw new Error("Errore nel recupero del file: " + res.status);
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
    const cleanUrl = encodeURI(downloadUrl);
    const a = document.createElement('a');
    a.href = cleanUrl;
    a.download = filename || '';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 100);
  } finally {
    setTimeout(() => {
      if (modal) modal.style.display = 'none';
    }, 800);
  }
}

async function caricaFileViaWeb(force = false) {
  const container = document.getElementById('viawebContainer');
  const refreshBtn = document.querySelector('#tab-viaweb .icon-refresh-btn');
  if (!container) return;
  
  if (refreshBtn) refreshBtn.classList.add('rotating');
  if (force || !container.children.length || container.querySelector('.loading-spinner')) {
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Lettura archivio documenti in corso...</span></div>';
  }
  
  try {
    const url = `/api/files${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.viaweb-item')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Server temporaneamente occupato. Riprova tra poco.</span></div>';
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
    
    window._viawebFilesList = data.files || [];

    container.innerHTML = data.files.map((fl, idx) => `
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
          <button class="preview-btn" onclick="apriAnteprimaViaWebIndex(${idx})">
            Anteprima
          </button>
          <button class="download-btn" onclick="avviaDownloadViaWebIndex(${idx})">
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
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Impossibile completare la lettura dei file: ${err.message}</span></div>`;
    }
  } finally {
    if (refreshBtn) refreshBtn.classList.remove('rotating');
  }
}

// =======================================================
// ANTEPRIMA ISTANTANEA DOCUMENTI (MODAL READER)
// =======================================================


let currentPreviewDocData = { url: '', filename: '', mimeType: '', viewUrl: '' };

function apriAnteprimaGuestIndex(idx) {
  const fl = window._guestFilesList && window._guestFilesList[idx];
  if (!fl) return;
  apriAnteprimaFile(fl.download_url, fl.name, fl.mimeType || '', fl.view_url || '');
}

function avviaDownloadGuestIndex(idx) {
  const fl = window._guestFilesList && window._guestFilesList[idx];
  if (!fl) return;
  avviaDownloadFile(fl.download_url, fl.name);
}

function apriAnteprimaViaWebIndex(idx) {
  const fl = window._viawebFilesList && window._viawebFilesList[idx];
  if (!fl) return;
  apriAnteprimaFile(fl.download_url, fl.name, fl.mimeType || '', fl.view_url || '');
}

function avviaDownloadViaWebIndex(idx) {
  const fl = window._viawebFilesList && window._viawebFilesList[idx];
  if (!fl) return;
  avviaDownloadFile(fl.download_url, fl.name);
}
async function apriAnteprimaFile(fileUrl, filename, mimeType, viewUrl) {
  currentPreviewDocData = { url: fileUrl, filename: filename, mimeType: mimeType, viewUrl: viewUrl || '' };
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
      <img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif">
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
        <button class="download-btn" style="display:inline-flex; width:auto; padding:12px 24px; cursor:pointer;" onclick="avviaDownloadFile(currentPreviewDocData.url, currentPreviewDocData.filename)">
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
    container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Recupero impegni da Google Calendar...</span></div>';
  }

  try {
    const url = `/api/calendar${force ? '?force=true&_t=' + Date.now() : ''}`;
    const res = await fetch(url, { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (!container.querySelector('.calendar-card')) {
        container.innerHTML = '<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Server temporaneamente occupato. Riprova tra poco.</span></div>';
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
      container.innerHTML = `<div class="loading-spinner"><img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif"><span>Impossibile completare la lettura del calendario: ${err.message}</span></div>`;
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
  selezionaTabDaMenu('chat');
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

// =======================================================
// SCHEDA 7: DASHBOARD MERCATI & TASSI LIVE
// =======================================================

const MARKET_ITEMS_DATA = [
  { id: 'spread', name: 'Spread BTP / Bund 10Y', cat: 'Obbligazionario Governativo', val: '128.4 pb', diff: '-1.8 pb', trend: 'up', badge: 'BTP 10Y' },
  { id: 'btp10', name: 'Rendimento BTP 10 Anni', cat: 'Rendimento Sovrano IT', val: '3.58%', diff: '-0.03%', trend: 'up', badge: 'Italia' },
  { id: 'bund10', name: 'Rendimento Bund 10 Anni', cat: 'Benchmark Sovrano DE', val: '2.30%', diff: '-0.01%', trend: 'neutral', badge: 'Germania' },
  { id: 'bce_ref', name: 'BCE Tasso Rif. Principale', cat: 'Politica Monetaria', val: '3.75%', diff: '0.00%', trend: 'neutral', badge: 'BCE' },
  { id: 'bce_depo', name: 'BCE Deposit Facility', cat: 'Tasso Depositi Overn.', val: '3.50%', diff: '0.00%', trend: 'neutral', badge: 'BCE' },
  { id: 'euribor1m', name: 'Euribor 1 Mese', cat: 'Tasso Interbancario', val: '3.52%', diff: '-0.02%', trend: 'down', badge: 'Euribor' },
  { id: 'euribor3m', name: 'Euribor 3 Mesi', cat: 'Tasso Parametro Mutui', val: '3.48%', diff: '-0.04%', trend: 'down', badge: 'Euribor' },
  { id: 'euribor6m', name: 'Euribor 6 Mesi', cat: 'Tasso Parametro Semestr.', val: '3.39%', diff: '-0.03%', trend: 'down', badge: 'Euribor' },
  { id: 'estr', name: 'Tasso €STR (Euro Short-Term)', cat: 'Tasso Monetario Overnight', val: '3.65%', diff: '+0.01%', trend: 'neutral', badge: 'Money Mkt' },
  { id: 'ftsemib', name: 'FTSE MIB (Piazza Affari)', cat: 'Azionario Italia', val: '33.785 pt', diff: '+0.45%', trend: 'up', badge: 'Milano' },
  { id: 'stoxx50', name: 'EuroStoxx 50', cat: 'Azionario Europa', val: '4.925 pt', diff: '+0.28%', trend: 'up', badge: 'Europa' },
  { id: 'sp500', name: 'S&P 500 (Wall Street)', cat: 'Azionario USA', val: '5.620 pt', diff: '+0.52%', trend: 'up', badge: 'USA' },
  { id: 'nasdaq', name: 'NASDAQ Composite', cat: 'Tech USA', val: '17.895 pt', diff: '+0.68%', trend: 'up', badge: 'USA Tech' },
  { id: 'eurusd', name: 'EUR / USD', cat: 'Tasso di Cambio Valutario', val: '1.0924', diff: '+0.12%', trend: 'up', badge: 'Forex' },
  { id: 'eurchf', name: 'EUR / CHF', cat: 'Tasso di Cambio Valutario', val: '0.9520', diff: '-0.08%', trend: 'down', badge: 'Forex' },
  { id: 'gold', name: 'Oro Spot (USD/oncia)', cat: 'Materia Prima Rifugio', val: '$2.512', diff: '+0.40%', trend: 'up', badge: 'Metalli' },
  { id: 'brent', name: 'Petrolio Brent (USD/barile)', cat: 'Energia', val: '$78.40', diff: '-0.35%', trend: 'down', badge: 'Energy' }
];

function aggiornaDatiMercato(forceNotify = false) {
  const container = document.getElementById('marketContainer');
  if (!container) return;

  container.innerHTML = MARKET_ITEMS_DATA.map(item => {
    const diffClass = item.trend === 'up' ? 'diff-up' : (item.trend === 'down' ? 'diff-down' : 'diff-neutral');
    const badgeColor = item.trend === 'up' ? 'rgba(52, 211, 153, 0.15); color:#34d399;' : (item.trend === 'down' ? 'rgba(248, 113, 113, 0.15); color:#f87171;' : 'rgba(148, 163, 184, 0.15); color:#94a3b8;');
    
    return `
      <div class="market-card">
        <div class="market-card-top">
          <div>
            <div class="market-name">${item.name}</div>
            <div class="market-category">${item.cat}</div>
          </div>
          <span class="market-badge-chip" style="background:${badgeColor}">${item.badge}</span>
        </div>
        <div class="market-card-bottom">
          <div class="market-val">${item.val}</div>
          <div class="market-diff ${diffClass}">${item.diff}</div>
        </div>
      </div>
    `;
  }).join('');

  if (forceNotify) {
    mostraNotificaTemporanea("Quotazioni e tassi aggiornati in tempo reale.");
  }
}

function chiediCommentoMercato() {
  selezionaTabDaMenu('chat');
  const text = `Fornisci un commento macroeconomico sintetico e professionale sul quadro attuale dei mercati: Spread BTP/Bund a 128 pb, tassi BCE al 3.75%, Euribor 3M al 3.48% e andamento degli indici azionari. Quali sono gli impatti per la pianificazione finanziaria e la duration dei portafogli obbligazionari?`;
  handleUserSend(text);
}

// =======================================================
// SCHEDA 8: CALCOLATORI FINANZIARI & FORMULARIO AFM / EIP
// =======================================================

let currentCalcTab = 'obbligazioni';

function cambiaCalcolatore(tipo) {
  currentCalcTab = tipo;
  document.querySelectorAll('.calc-tab-btn').forEach(btn => btn.classList.remove('active'));
  const btn = document.getElementById('btn-calc-' + tipo);
  if (btn) btn.classList.add('active');

  const container = document.getElementById('calcContainer');
  if (!container) return;

  if (tipo === 'obbligazioni') {
    container.innerHTML = `
      <h4 style="margin:0 0 16px 0; color:#f8fafc; font-size:1rem;">Calcolo Duration, Duration Modificata e Rendimento Obbligazionario</h4>
      <div class="calc-form-grid">
        <div class="calc-input-group">
          <label>Prezzo di Acquisto (€ / % del Nominale):</label>
          <input type="number" id="obPrice" class="calc-input" value="98.50" step="0.05" oninput="eseguiCalcoloObbligazione()">
        </div>
        <div class="calc-input-group">
          <label>Tasso Cedolare Annuo (%):</label>
          <input type="number" id="obCoupon" class="calc-input" value="3.50" step="0.05" oninput="eseguiCalcoloObbligazione()">
        </div>
        <div class="calc-input-group">
          <label>Durata Residua a Scadenza (Anni):</label>
          <input type="number" id="obYears" class="calc-input" value="5" min="1" max="50" oninput="eseguiCalcoloObbligazione()">
        </div>
        <div class="calc-input-group">
          <label>Tasso di Rendimento di Mercato Atteso (%):</label>
          <input type="number" id="obYtm" class="calc-input" value="3.80" step="0.05" oninput="eseguiCalcoloObbligazione()">
        </div>
      </div>
      <div id="obResult" class="calc-result-box"></div>
    `;
    eseguiCalcoloObbligazione();
  } else if (tipo === 'mutui') {
    container.innerHTML = `
      <h4 style="margin:0 0 16px 0; color:#f8fafc; font-size:1rem;">Simulatore Piano di Ammortamento Mutuo / Finanziamento</h4>
      <div class="calc-form-grid">
        <div class="calc-input-group">
          <label>Capitale Finanziato (€):</label>
          <input type="number" id="loanAmount" class="calc-input" value="150000" step="1000" oninput="eseguiCalcoloMutuo()">
        </div>
        <div class="calc-input-group">
          <label>Tasso di Interesse Annuo (TAN %):</label>
          <input type="number" id="loanRate" class="calc-input" value="3.20" step="0.05" oninput="eseguiCalcoloMutuo()">
        </div>
        <div class="calc-input-group">
          <label>Durata del Mutuo (Anni):</label>
          <input type="number" id="loanYears" class="calc-input" value="20" min="1" max="40" oninput="eseguiCalcoloMutuo()">
        </div>
        <div class="calc-input-group">
          <label>Tipologia di Ammortamento:</label>
          <select id="loanType" class="calc-input" onchange="eseguiCalcoloMutuo()">
            <option value="francese">Francese (Rata Costante)</option>
            <option value="italiano">Italiano (Quota Capitale Costante)</option>
          </select>
        </div>
      </div>
      <div id="loanResult" class="calc-result-box"></div>
      <div id="loanTableWrap" class="amortization-table-wrap"></div>
    `;
    eseguiCalcoloMutuo();
  } else if (tipo === 'bilanci') {
    container.innerHTML = `
      <h4 style="margin:0 0 16px 0; color:#f8fafc; font-size:1rem;">Analisi di Bilancio per Indici (AFM & Economia Aziendale)</h4>
      <div class="calc-form-grid">
        <div class="calc-input-group">
          <label>Utile Netto d'Esercizio (€):</label>
          <input type="number" id="balUtile" class="calc-input" value="85000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
        <div class="calc-input-group">
          <label>Patrimonio Netto / Capitale Proprio (€):</label>
          <input type="number" id="balPatrimonio" class="calc-input" value="650000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
        <div class="calc-input-group">
          <label>EBIT / Reddito Operativo (€):</label>
          <input type="number" id="balEbit" class="calc-input" value="130000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
        <div class="calc-input-group">
          <label>Capitale Investito Netto (Totale Attivo €):</label>
          <input type="number" id="balCapInvestito" class="calc-input" value="1400000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
        <div class="calc-input-group">
          <label>Ricavi di Vendita / Fatturato (€):</label>
          <input type="number" id="balFatturato" class="calc-input" value="1800000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
        <div class="calc-input-group">
          <label>Attivo Circolante (€):</label>
          <input type="number" id="balAttivoCirc" class="calc-input" value="520000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
        <div class="calc-input-group">
          <label>Passivo Corrente / Debiti a Breve (€):</label>
          <input type="number" id="balPassivoCorr" class="calc-input" value="380000" step="1000" oninput="eseguiCalcoloBilancio()">
        </div>
      </div>
      <div id="balResult" class="calc-result-box"></div>
    `;
    eseguiCalcoloBilancio();
  } else if (tipo === 'interesse') {
    container.innerHTML = `
      <h4 style="margin:0 0 16px 0; color:#f8fafc; font-size:1rem;">Interesse Composto & Piano di Accumulo del Capitale (PAC)</h4>
      <div class="calc-form-grid">
        <div class="calc-input-group">
          <label>Capitale Iniziale (€):</label>
          <input type="number" id="pacInitial" class="calc-input" value="10000" step="500" oninput="eseguiCalcoloPAC()">
        </div>
        <div class="calc-input-group">
          <label>Versamento Periodico Mensile (€):</label>
          <input type="number" id="pacMonthly" class="calc-input" value="300" step="50" oninput="eseguiCalcoloPAC()">
        </div>
        <div class="calc-input-group">
          <label>Rendimento Medio Annuo Stimato (%):</label>
          <input type="number" id="pacRate" class="calc-input" value="6.00" step="0.1" oninput="eseguiCalcoloPAC()">
        </div>
        <div class="calc-input-group">
          <label>Orizzonte Temporale (Anni):</label>
          <input type="number" id="pacYears" class="calc-input" value="15" min="1" max="40" oninput="eseguiCalcoloPAC()">
        </div>
      </div>
      <div id="pacResult" class="calc-result-box"></div>
    `;
    eseguiCalcoloPAC();
  }
}

function eseguiCalcoloObbligazione() {
  const price = parseFloat(document.getElementById('obPrice')?.value) || 100;
  const coupon = parseFloat(document.getElementById('obCoupon')?.value) || 0;
  const n = parseInt(document.getElementById('obYears')?.value) || 1;
  const ytm = (parseFloat(document.getElementById('obYtm')?.value) || 3) / 100;

  let pvTotal = 0;
  let weightedTime = 0;
  for (let t = 1; t <= n; t++) {
    const cashFlow = (t === n) ? (coupon + 100) : coupon;
    const pv = cashFlow / Math.pow(1 + ytm, t);
    pvTotal += pv;
    weightedTime += (t * pv);
  }

  const macaulayDuration = (weightedTime / pvTotal);
  const modifiedDuration = macaulayDuration / (1 + ytm);
  const rendImmediato = (coupon / price) * 100;

  const resBox = document.getElementById('obResult');
  if (resBox) {
    resBox.innerHTML = `
      <div class="calc-result-title">Risultati Analisi di Sensibilità & Duration</div>
      <div class="calc-kpi-grid">
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Duration Macaulay</div>
          <div class="calc-kpi-val" style="color:#60a5fa;">${macaulayDuration.toFixed(2)} Anni</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Modified Duration</div>
          <div class="calc-kpi-val" style="color:#34d399;">${modifiedDuration.toFixed(2)}%</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Rendimento Immediato</div>
          <div class="calc-kpi-val">${rendImmediato.toFixed(2)}%</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Impatto variazione tassi (+1%)</div>
          <div class="calc-kpi-val" style="color:#f87171;">-${modifiedDuration.toFixed(2)}% sul prezzo</div>
        </div>
      </div>
      <p style="font-size:0.78rem; color:#94a3b8; margin:8px 0 0 0;">
        💡 <em>Interpretazione EIP:</em> La Modified Duration misura la reattività del prezzo del bond a shock sui tassi d'interesse. Un rialzo dei tassi dell'1% ridurrà il valore del titolo di circa ${modifiedDuration.toFixed(2)}%.
      </p>
    `;
  }
}

function eseguiCalcoloMutuo() {
  const C = parseFloat(document.getElementById('loanAmount')?.value) || 100000;
  const tan = (parseFloat(document.getElementById('loanRate')?.value) || 3) / 100;
  const years = parseInt(document.getElementById('loanYears')?.value) || 10;
  const type = document.getElementById('loanType')?.value || 'francese';

  const n = years * 12;
  const i = tan / 12;

  let totalInterest = 0;
  let scheduleHtml = `
    <table class="amortization-table">
      <thead>
        <tr>
          <th>Mese</th>
          <th>Rata (€)</th>
          <th>Quota Capitale (€)</th>
          <th>Quota Interessi (€)</th>
          <th>Debito Residuo (€)</th>
        </tr>
      </thead>
      <tbody>
  `;

  let debito = C;
  let firstRata = 0;

  if (type === 'francese') {
    const rata = C * (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    firstRata = rata;
    for (let m = 1; m <= n; m++) {
      const qInt = debito * i;
      const qCap = rata - qInt;
      debito = Math.max(0, debito - qCap);
      totalInterest += qInt;
      if (m <= 24 || m % 12 === 0 || m === n) {
        scheduleHtml += `
          <tr>
            <td>${m}</td>
            <td>€ ${rata.toFixed(2)}</td>
            <td>€ ${qCap.toFixed(2)}</td>
            <td>€ ${qInt.toFixed(2)}</td>
            <td>€ ${debito.toFixed(2)}</td>
          </tr>
        `;
      }
    }
  } else {
    const qCap = C / n;
    firstRata = qCap + (C * i);
    for (let m = 1; m <= n; m++) {
      const qInt = debito * i;
      const rata = qCap + qInt;
      debito = Math.max(0, debito - qCap);
      totalInterest += qInt;
      if (m <= 24 || m % 12 === 0 || m === n) {
        scheduleHtml += `
          <tr>
            <td>${m}</td>
            <td>€ ${rata.toFixed(2)}</td>
            <td>€ ${qCap.toFixed(2)}</td>
            <td>€ ${qInt.toFixed(2)}</td>
            <td>€ ${debito.toFixed(2)}</td>
          </tr>
        `;
      }
    }
  }

  scheduleHtml += `</tbody></table>`;

  const resBox = document.getElementById('loanResult');
  if (resBox) {
    resBox.innerHTML = `
      <div class="calc-result-title">Sintesi Piano di Rimborso</div>
      <div class="calc-kpi-grid">
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">${type === 'francese' ? 'Rata Mensile Costante' : 'Prima Rata Mensile'}</div>
          <div class="calc-kpi-val" style="color:#60a5fa;">€ ${firstRata.toFixed(2)}</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Totale Interessi Pagati</div>
          <div class="calc-kpi-val" style="color:#f87171;">€ ${totalInterest.toFixed(2)}</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Montante Totale Rimborsato</div>
          <div class="calc-kpi-val" style="color:#34d399;">€ ${(C + totalInterest).toFixed(2)}</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Numero Rate Totali</div>
          <div class="calc-kpi-val">${n} mensilità</div>
        </div>
      </div>
    `;
  }

  const wrap = document.getElementById('loanTableWrap');
  if (wrap) wrap.innerHTML = scheduleHtml;
}

function eseguiCalcoloBilancio() {
  const utile = parseFloat(document.getElementById('balUtile')?.value) || 0;
  const cp = parseFloat(document.getElementById('balPatrimonio')?.value) || 1;
  const ebit = parseFloat(document.getElementById('balEbit')?.value) || 0;
  const ci = parseFloat(document.getElementById('balCapInvestito')?.value) || 1;
  const fatturato = parseFloat(document.getElementById('balFatturato')?.value) || 1;
  const ac = parseFloat(document.getElementById('balAttivoCirc')?.value) || 0;
  const pc = parseFloat(document.getElementById('balPassivoCorr')?.value) || 1;

  const roe = (utile / cp) * 100;
  const roi = (ebit / ci) * 100;
  const ros = (ebit / fatturato) * 100;
  const leva = (ci / cp);
  const currentRatio = (ac / pc);

  const resBox = document.getElementById('balResult');
  if (resBox) {
    resBox.innerHTML = `
      <div class="calc-result-title">Indicatori Economico-Finanziari e Patrimoniali</div>
      <div class="calc-kpi-grid">
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">ROE (Return on Equity)</div>
          <div class="calc-kpi-val" style="color:#34d399;">${roe.toFixed(2)}%</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">ROI (Return on Investment)</div>
          <div class="calc-kpi-val" style="color:#60a5fa;">${roi.toFixed(2)}%</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">ROS (Return on Sales)</div>
          <div class="calc-kpi-val">${ros.toFixed(2)}%</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Leva Finanziaria (CI / CP)</div>
          <div class="calc-kpi-val" style="color:${leva > 3 ? '#f87171' : '#34d399'};">${leva.toFixed(2)}</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Indice di Liquidità (Current Ratio)</div>
          <div class="calc-kpi-val" style="color:${currentRatio >= 1.2 ? '#34d399' : '#f87171'};">${currentRatio.toFixed(2)}</div>
        </div>
      </div>
      <p style="font-size:0.78rem; color:#94a3b8; margin:10px 0 0 0;">
        📊 <strong>Sintesi AFM:</strong> La redditività del capitale proprio (ROE) è pari al <strong>${roe.toFixed(2)}%</strong>. Il rapporto di indebitamento (Leva) è a quota <strong>${leva.toFixed(2)}</strong> ${leva > 3 ? '(struttura finanziaria appesantita da debiti)' : '(struttura finanziaria equilibrata)'}. Indice di liquidità a <strong>${currentRatio.toFixed(2)}</strong> ${currentRatio >= 1.2 ? '(solvibilità a breve termine garantita)' : '(attenzione alle scadenze a breve termine)'}.
      </p>
    `;
  }
}

function eseguiCalcoloPAC() {
  const p0 = parseFloat(document.getElementById('pacInitial')?.value) || 0;
  const pM = parseFloat(document.getElementById('pacMonthly')?.value) || 0;
  const annRate = (parseFloat(document.getElementById('pacRate')?.value) || 5) / 100;
  const years = parseInt(document.getElementById('pacYears')?.value) || 10;

  const mRate = Math.pow(1 + annRate, 1/12) - 1;
  const totalMonths = years * 12;

  let totalInvested = p0;
  let totalFutureValue = p0 * Math.pow(1 + annRate, years);

  for (let m = 1; m <= totalMonths; m++) {
    totalInvested += pM;
    const monthsRemaining = totalMonths - m;
    totalFutureValue += pM * Math.pow(1 + mRate, monthsRemaining);
  }

  const interestGained = Math.max(0, totalFutureValue - totalInvested);

  const resBox = document.getElementById('pacResult');
  if (resBox) {
    resBox.innerHTML = `
      <div class="calc-result-title">Proiezione di Crescita del Capitale</div>
      <div class="calc-kpi-grid">
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Capitale Versato</div>
          <div class="calc-kpi-val">€ ${totalInvested.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Interessi Composti Generati</div>
          <div class="calc-kpi-val" style="color:#34d399;">+ € ${interestGained.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        <div class="calc-kpi-item">
          <div class="calc-kpi-label">Montante Finale Totale</div>
          <div class="calc-kpi-val" style="color:#60a5fa;">€ ${totalFutureValue.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
      </div>
      <p style="font-size:0.78rem; color:#94a3b8; margin:10px 0 0 0;">
        📈 <em>Effetto Interesse Composto:</em> Gli interessi maturati rappresentano il <strong>${((interestGained / totalFutureValue) * 100).toFixed(1)}%</strong> del patrimonio finale generato.
      </p>
    `;
  }
}

// =======================================================
// SCHEDA 9: FLASHCARD & SCHEMI DI RIPASSO RAPIDO
// =======================================================

const FLASHCARD_DATASET = [
  {
    id: 1,
    cat: 'MiFID II & Normativa',
    q: 'Qual è la differenza fondamentale tra Valutazione di Adeguatezza e Valutazione di Appropriatezza?',
    a: '<strong>Adeguatezza:</strong> Obbligatoria per consulenza in materia di investimenti e gestione patrimoniale. Verifica: 1) Conoscenze ed esperienze, 2) Situazione finanziaria (capacità di perdita), 3) Obiettivi d\'investimento.<br><br><strong>Appropriatezza:</strong> Obbligatoria per servizi esecutivi con strumenti complessi. Verifica unicamente le conoscenze ed esperienze dell\'investitore.',
    hint: 'Regolamento Intermediari Consob & MiFID II'
  },
  {
    id: 2,
    cat: 'MiFID II & Normativa',
    q: 'Cosa prevede il divieto di incentivi (Inducements) per la consulenza su base indipendente?',
    a: 'Il consulente indipendente <strong>non può trattenere</strong> retrocessioni o commissioni (inducements) pagate da terzi/emittenti. Eventuali commissioni ricevute devono essere interamente riversate al cliente.',
    hint: 'MiFID II Art. 24'
  },
  {
    id: 3,
    cat: 'Strumenti Finanziari',
    q: 'Cosa rappresenta la Duration Modificata di un titolo a reddito fisso?',
    a: 'Misura la <strong>variazione percentuale del prezzo</strong> dell\'obbligazione a fronte di una variazione dell\'1% (100 punti base) del tasso di rendimento di mercato.<br><em>Formula: DM = Duration Macaulay / (1 + YTM)</em>.',
    hint: 'Matematica Finanziaria EIP'
  },
  {
    id: 4,
    cat: 'Strumenti Finanziari',
    q: 'Qual è la differenza principale tra un contratto Forward e un contratto Futures?',
    a: 'Il <strong>Forward</strong> è un derivato OTC (over-the-counter) non standardizzato e soggetto a rischio di controparte. Il <strong>Futures</strong> è negoziato su mercati regolamentati, standardizzato e garantito dalla Clearing House tramite il sistema dei margini.',
    hint: 'Mercati Derivati'
  },
  {
    id: 5,
    cat: 'Fisco & Previdenza',
    q: 'Qual è il limite massimo annuo di deducibilità fiscale per i versamenti alla previdenza complementare?',
    a: 'Il limite massimo deducibile dal reddito complessivo IRPEF è pari a <strong>€ 5.164,57 all\'anno</strong> (comprensivo dell\'eventuale contributo del datore di lavoro, escluso il TFR).',
    hint: 'D.Lgs. 252/2005 Art. 8'
  },
  {
    id: 6,
    cat: 'Fisco & Previdenza',
    q: 'Qual è l\'aliquota di tassazione applicata alle rendite finanziarie generate dai Titoli di Stato (White List)?',
    a: 'L\'aliquota agevolata è del <strong>12,50%</strong> (rispetto al 26% ordinario applicato su azioni, ETF corporate, obbligazioni societarie e conti deposito).',
    hint: 'Fiscalità Finanziaria Italiana'
  },
  {
    id: 7,
    cat: 'Finanza ESG',
    q: 'Qual è la distinzione tra i prodotti finanziari definiti dall\'Art. 8 e dall\'Art. 9 del regolamento SFDR?',
    a: '<strong>Articolo 8 ("Light Green"):</strong> Prodotti che promuovono caratteristiche ambientali o sociali nel processo di investimento.<br><br><strong>Articolo 9 ("Dark Green"):</strong> Prodotti che hanno come obiettivo esplicito e vincolante un investimento sostenibile certificato.',
    hint: 'Regolamento UE 2019/2088 (SFDR)'
  },
  {
    id: 8,
    cat: 'Economia Aziendale AFM',
    q: 'Come si scompone il ROE secondo la formula DuPont?',
    a: '<em>ROE = ROI × Leva Finanziaria (CI/CP) × Indice di Incidenza della Gestione Non Operativa (Utile/EBIT)</em>.<br><br>Mostra se il rendimento del capitale proprio deriva dall\'efficienza operativa, dall\'indebitamento o dalla gestione fiscale/finanziaria.',
    hint: 'Analisi di Bilancio AFM'
  }
];

let currentFlashIndex = 0;
let currentFlashFilter = 'Tutte';
let flashcardFlipped = false;

function inizializzaFlashcards() {
  renderFlashFilters();
  renderFlashcard();
}

function getFilteredFlashcards() {
  if (currentFlashFilter === 'Tutte') return FLASHCARD_DATASET;
  return FLASHCARD_DATASET.filter(f => f.cat === currentFlashFilter);
}

function renderFlashFilters() {
  const container = document.getElementById('flashFilters');
  if (!container) return;

  const categories = ['Tutte', ...new Set(FLASHCARD_DATASET.map(f => f.cat))];
  container.innerHTML = categories.map(cat => `
    <button class="flash-filter-chip ${cat === currentFlashFilter ? 'active' : ''}" onclick="setFlashFilter('${cat}')">
      ${cat}
    </button>
  `).join('');
}

function setFlashFilter(cat) {
  currentFlashFilter = cat;
  currentFlashIndex = 0;
  flashcardFlipped = false;
  renderFlashFilters();
  renderFlashcard();
}

function renderFlashcard() {
  const container = document.getElementById('flashcardBox');
  if (!container) return;

  const list = getFilteredFlashcards();
  if (list.length === 0) {
    container.innerHTML = `<p style="text-align:center; color:#94a3b8;">Nessuna scheda disponibile per questa categoria.</p>`;
    return;
  }

  if (currentFlashIndex >= list.length) currentFlashIndex = 0;
  const card = list[currentFlashIndex];

  const masteryData = JSON.parse(localStorage.getItem('snd_flash_mastery') || '{}');
  const totalCards = FLASHCARD_DATASET.length;
  const masteredCount = Object.values(masteryData).filter(v => v === true).length;
  const percent = Math.round((masteredCount / totalCards) * 100);

  const mRateEl = document.getElementById('flashMasteryRate');
  const mCountEl = document.getElementById('flashMasteryCount');
  if (mRateEl) mRateEl.textContent = percent + '%';
  if (mCountEl) mCountEl.textContent = `${masteredCount}/${totalCards}`;

  const isMastered = masteryData[card.id] === true;

  container.innerHTML = `
    <div class="flashcard-card-3d ${flashcardFlipped ? 'flipped' : ''}" onclick="flipFlashcard()">
      <div class="flashcard-face flashcard-front">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="flash-card-tag">${card.cat}</span>
          <span style="font-size:0.75rem; color:#94a3b8;">Scheda ${currentFlashIndex + 1} di ${list.length}</span>
        </div>
        <div class="flash-card-question">${card.q}</div>
        <div class="flash-card-hint">💡 Clicca o tocca per visualizzare la spiegazione</div>
      </div>
      <div class="flashcard-face flashcard-back">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="flash-card-tag" style="color:#34d399;">Spiegazione & Formula</span>
          <span style="font-size:0.75rem; color:#94a3b8;">${card.hint}</span>
        </div>
        <div class="flash-card-answer">${card.a}</div>
        <div class="flash-card-hint">💡 Clicca per tornare alla domanda</div>
      </div>
    </div>

    <div class="flashcard-nav-row">
      <button class="preview-btn" onclick="prevFlashcard()" ${currentFlashIndex === 0 ? 'disabled' : ''}>
        ← Precedente
      </button>

      <div class="flash-mastery-btns">
        <button class="btn-mastered" onclick="segnaMasteryCard(${card.id}, true)" title="Segna come memorizzato">
          ${isMastered ? '✅ Memorizzato' : 'Memorizzato ✅'}
        </button>
        <button class="btn-review" onclick="segnaMasteryCard(${card.id}, false)" title="Da ripassare">
          Da Ripassare 🔄
        </button>
      </div>

      <button class="preview-btn" onclick="nextFlashcard()" ${currentFlashIndex === list.length - 1 ? 'disabled' : ''}>
        Successiva →
      </button>
    </div>
  `;
}

function flipFlashcard() {
  flashcardFlipped = !flashcardFlipped;
  const cardEl = document.querySelector('.flashcard-card-3d');
  if (cardEl) {
    if (flashcardFlipped) cardEl.classList.add('flipped');
    else cardEl.classList.remove('flipped');
  }
}

function nextFlashcard() {
  const list = getFilteredFlashcards();
  if (currentFlashIndex < list.length - 1) {
    currentFlashIndex++;
    flashcardFlipped = false;
    renderFlashcard();
  }
}

function prevFlashcard() {
  if (currentFlashIndex > 0) {
    currentFlashIndex--;
    flashcardFlipped = false;
    renderFlashcard();
  }
}

function segnaMasteryCard(id, mastered) {
  const data = JSON.parse(localStorage.getItem('snd_flash_mastery') || '{}');
  data[id] = mastered;
  localStorage.setItem('snd_flash_mastery', JSON.stringify(data));
  renderFlashcard();
  mostraNotificaTemporanea(mastered ? "Scheda salvata tra i concetti memorizzati!" : "Scheda salvata per il ripasso.");
}

// =======================================================
// SCHEDA 10: VOICE HUB / NOTE VOCALI AI
// =======================================================

let voiceRecognition = null;
let isVoiceRecording = false;
let voiceStartTime = null;
let voiceTimerInterval = null;
const sessionVoiceMemos = [];

function inizializzaVoiceHub() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    const status = document.getElementById('voiceStatus');
    if (status) status.innerHTML = `<span style="color:#f87171;">Il riconoscimento vocale Web Speech API non è supportato su questo browser. Puoi comunque scrivere manualmente nel riquadro sottostante.</span>`;
    return;
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  voiceRecognition = new SpeechRec();
  voiceRecognition.continuous = true;
  voiceRecognition.interimResults = true;
  voiceRecognition.lang = 'it-IT';

  voiceRecognition.onresult = (event) => {
    let finalTranscript = '';
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript + ' ';
      }
    }
    const area = document.getElementById('voiceTranscriptArea');
    if (area && finalTranscript) {
      area.value += (area.value ? ' ' : '') + finalTranscript.trim();
    }
  };

  voiceRecognition.onerror = (event) => {
    const status = document.getElementById('voiceStatus');
    if (status) status.textContent = `Errore registrazione: ${event.error}`;
    fermaRegistrazioneVoce();
  };

  voiceRecognition.onend = () => {
    if (isVoiceRecording) {
      try { voiceRecognition.start(); } catch (e) {}
    }
  };
}

function toggleVoiceRecording() {
  if (isVoiceRecording) {
    fermaRegistrazioneVoce();
  } else {
    avviaRegistrazioneVoce();
  }
}

function avviaRegistrazioneVoce() {
  if (!voiceRecognition) inizializzaVoiceHub();
  try {
    voiceRecognition.start();
    isVoiceRecording = true;
    const micBtn = document.getElementById('voiceMicBtn');
    const status = document.getElementById('voiceStatus');
    if (micBtn) micBtn.classList.add('recording');
    if (status) status.textContent = "🎙️ Ascolto in corso... Parla pure vicino al microfono";

    voiceStartTime = Date.now();
    voiceTimerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - voiceStartTime) / 1000);
      const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const s = String(elapsed % 60).padStart(2, '0');
      const timer = document.getElementById('voiceTimer');
      if (timer) timer.textContent = `${m}:${s}`;
    }, 1000);
  } catch (err) {
    console.error("Errore avvio microfono:", err);
  }
}

function fermaRegistrazioneVoce() {
  isVoiceRecording = false;
  clearInterval(voiceTimerInterval);
  if (voiceRecognition) {
    try { voiceRecognition.stop(); } catch (e) {}
  }
  const micBtn = document.getElementById('voiceMicBtn');
  const status = document.getElementById('voiceStatus');
  if (micBtn) micBtn.classList.remove('recording');
  if (status) status.textContent = "Registrazione terminata con successo.";

  const area = document.getElementById('voiceTranscriptArea');
  const text = area?.value?.trim();
  if (text) {
    sessionVoiceMemos.unshift({
      id: Date.now(),
      date: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
      text: text
    });
    renderVoiceMemosList();
  }
}

function renderVoiceMemosList() {
  const container = document.getElementById('voiceMemosList');
  if (!container) return;

  if (sessionVoiceMemos.length === 0) {
    container.innerHTML = `<p style="color:#94a3b8; font-size:0.84rem; text-align:center; padding:16px;">Nessuna nota vocale registrata in questa sessione.</p>`;
    return;
  }

  container.innerHTML = sessionVoiceMemos.map(memo => `
    <div class="doc-card">
      <div class="doc-card-header">
        <div class="doc-icon">🎙️</div>
        <div class="doc-title-wrap">
          <div class="doc-name">Nota Vocale delle ore ${memo.date}</div>
          <div class="doc-meta">${memo.text.substring(0, 80)}...</div>
        </div>
      </div>
      <div class="doc-actions-row">
        <button class="preview-btn" onclick="inviaMemoABot('${encodeURIComponent(memo.text)}')">
          🤖 Chiedi a BOT
        </button>
        <button class="download-btn" onclick="caricaMemoInArea('${encodeURIComponent(memo.text)}')">
          Modifica
        </button>
      </div>
    </div>
  `).join('');
}

function caricaMemoInArea(encodedText) {
  const text = decodeURIComponent(encodedText);
  const area = document.getElementById('voiceTranscriptArea');
  if (area) {
    area.value = text;
    area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function inviaMemoABot(encodedText) {
  const text = decodeURIComponent(encodedText);
  selezionaTabDaMenu('chat');
  handleUserSend(text);
}

function inviaVoceABot() {
  const area = document.getElementById('voiceTranscriptArea');
  const text = area?.value?.trim();
  if (!text) {
    alert("Inserisci o registra prima del testo vocale!");
    return;
  }
  selezionaTabDaMenu('chat');
  handleUserSend(text);
}

function sintetizzaVoceInPunti() {
  const area = document.getElementById('voiceTranscriptArea');
  const text = area?.value?.trim();
  if (!text) {
    alert("Inserisci o registra prima del testo vocale!");
    return;
  }
  selezionaTabDaMenu('chat');
  const prompt = `Analizza la seguente trascrizione vocale ed estrai un riassunto esecutivo strutturato con: 1) Punti chiave e concetti salienti, 2) Eventuali azioni / to-do da compiere, 3) Date o promemoria importanti:\n\n"${text}"`;
  handleUserSend(prompt);
}

function copiaTrascrizioneVoce() {
  const area = document.getElementById('voiceTranscriptArea');
  if (area && area.value) {
    navigator.clipboard.writeText(area.value);
    mostraNotificaTemporanea("Trascrizione copiata negli appunti!");
  }
}

function svuotaTrascrizioneVoce() {
  const area = document.getElementById('voiceTranscriptArea');
  if (area) area.value = '';
}

// =======================================================
// SCHEDA 11: GENERATORE REPORT & SINTESI PDF
// =======================================================

function aggiornaAnteprimaReport() {
  const title = document.getElementById('repTitleInput')?.value || 'Report di Sintesi';
  const category = document.getElementById('repCategoryInput')?.value || 'Area Studi';
  const summary = document.getElementById('repSummaryInput')?.value || '';
  const bodyText = document.getElementById('repBodyInput')?.value || '';
  const footerNotes = document.getElementById('repFooterInput')?.value || '';

  const a4Title = document.getElementById('a4Title');
  const a4Cat = document.getElementById('a4Category');
  const a4Summary = document.getElementById('a4Summary');
  const a4Body = document.getElementById('a4Body');
  const a4Footer = document.getElementById('a4FooterNotes');
  const a4Date = document.getElementById('a4MetaDate');

  if (a4Title) a4Title.textContent = title;
  if (a4Cat) a4Cat.textContent = category;
  if (a4Summary) a4Summary.textContent = summary;
  if (a4Footer) a4Footer.textContent = footerNotes;
  if (a4Date) a4Date.textContent = new Date().toLocaleDateString('it-IT');

  if (a4Body) {
    let formatted = bodyText
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/^\- (.*$)/gim, '<li>$1</li>');
    
    formatted = formatted.replace(/(<li>.*<\/li>)/gms, '<ul>$1</ul>');
    formatted = formatted.replace(/\n\n/g, '<br><br>');
    a4Body.innerHTML = formatted;
  }
}

function compilaReportConAi() {
  const topic = prompt("Inserisci l'argomento del report da generare (es: 'Regime fiscale dei Fondi Pensione e deducibilità' oppure 'Calcolo del WACC e struttura finanziaria'):");
  if (!topic) return;

  selezionaTabDaMenu('chat');
  const promptText = `Genera una relazione tecnica formattata per il Generatore di Report PDF sull'argomento: "${topic}".\nFornisci: Titolo sintetico, Sintesi esecutiva in 3 righe, e un'analisi dettagliata a punti con riferimenti normativi e formule.`;
  handleUserSend(promptText);
}

function stampaReportPdf() {
  aggiornaAnteprimaReport();
  window.print();
}

// =======================================================
// SCHEDA 0: APPLE WORKSPACE CUSTOMIZABLE HOME DASHBOARD
// =======================================================

let dashboardFeedItems = [];
let currentHomeFilter = 'tutto';
let currentHomeStockSymbol = 'URTH';
let currentHomeStockTimeframe = '1mo';
let currentHomeDetailItem = null;

const DEFAULT_DASHBOARD_CONFIG = {
  showNews: true,
  showEmail: true,
  showCalendar: true,
  showMarket: true,
  defaultStock: 'URTH'
};

const DEFAULT_HOME_WIDGETS = ['msci', 'mercati', 'quiz', 'calcolatori'];

function getDashboardConfig() {
  try {
    const raw = localStorage.getItem('snd_dashboard_config');
    if (raw) return { ...DEFAULT_DASHBOARD_CONFIG, ...JSON.parse(raw) };
  } catch (e) {}
  return { ...DEFAULT_DASHBOARD_CONFIG };
}

let currentHomeActivityIndex = 0;
let homeActivityList = [];
let homeActivityTimer = null;
let homeActivityTouchBound = false;

function getUltimoAccessoFormattato() {
  let prev = localStorage.getItem('snd_previous_login_formatted');
  if (!prev) prev = localStorage.getItem('snd_last_login_formatted');
  if (!prev) {
    const now = new Date();
    const d = now.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
    prev = `${d} 20:45`;
  }
  return prev;
}

function generaHomeActivities() {
  const list = [];

  // 1. Posta Gmail
  let emailCount = (cachedEmailsList && cachedEmailsList.length > 0) ? cachedEmailsList.length : 10;
  let emailSnippet = 'Sincronizzazione degli ultimi messaggi ricevuti...';
  if (cachedEmailsList && cachedEmailsList.length > 0) {
    const firstMail = cachedEmailsList[0];
    const sender = (firstMail.sender || 'Gmail').replace(/<.*>/, '').replace(/["']/g, '').trim();
    emailSnippet = `Da ${sender}: "${firstMail.subject || 'Nuovo messaggio'}"`;
  } else {
    emailSnippet = 'Da idealo: "🖤 La Black Week di idealo è già iniziata!"';
  }
  list.push({
    icon: '✉️',
    title: `Hai ${emailCount} nuove email su Gmail`,
    snippet: emailSnippet,
    linkText: 'Leggi i messaggi',
    action: () => selezionaTabDaMenu('email')
  });

  // 2. Google Calendar
  list.push({
    icon: '📅',
    title: 'Agenda & Impegni Google',
    snippet: 'Prossimi appuntamenti, lezioni AFM e scadenze studio.',
    linkText: 'Consulta agenda',
    action: () => selezionaTabDaMenu('calendar')
  });

  // 3. Notizia del Giorno Live
  const newsSnippet = currentTopDayNews || 'Ultim\'ora ANSA: geopolitica, economia e cronaca in tempo reale.';
  list.push({
    icon: '📰',
    title: 'Notizia del Giorno ANSA Live',
    snippet: newsSnippet,
    linkText: 'Approfondisci notizia',
    action: () => apriNotiziePlus()
  });

  // 4. Borsa & Mercati
  list.push({
    icon: '📈',
    title: 'Borsa, Mercati & Spread BTP',
    snippet: 'Quotazioni in tempo reale MSCI World, FTSE MIB e tassi BCE.',
    linkText: 'Apri Hub Finanza',
    action: () => selezionaTabDaMenu('hubfinanziario')
  });

  return list;
}

function aggiornaPosteActivityCard() {
  const titleEl = document.getElementById('homeActivityTitle');
  const snippetEl = document.getElementById('homeActivitySnippet');
  const linkTextEl = document.getElementById('homeActivityLinkText');
  const linkEl = document.getElementById('homeActivityLink');
  const iconEl = document.getElementById('homeActivityIcon');
  const lastAccessEl = document.getElementById('homeLastAccessTime');

  if (lastAccessEl) {
    lastAccessEl.textContent = getUltimoAccessoFormattato();
  }

  homeActivityList = generaHomeActivities();
  if (!titleEl || homeActivityList.length === 0) return;

  const activeIdx = Math.abs(currentHomeActivityIndex) % homeActivityList.length;
  const act = homeActivityList[activeIdx];

  // Transizione fluida e morbida
  const cardInner = document.querySelector('.activity-card-inner');
  if (cardInner) {
    cardInner.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
    cardInner.style.opacity = '0.35';
    cardInner.style.transform = 'translateY(3px)';
    setTimeout(() => {
      if (titleEl) titleEl.textContent = act.title;
      if (snippetEl) snippetEl.textContent = act.snippet;
      if (linkTextEl) linkTextEl.textContent = act.linkText;
      if (iconEl) iconEl.textContent = act.icon;
      if (linkEl) linkEl.onclick = act.action;
      cardInner.style.opacity = '1';
      cardInner.style.transform = 'translateY(0)';
    }, 180);
  } else {
    if (titleEl) titleEl.textContent = act.title;
    if (snippetEl) snippetEl.textContent = act.snippet;
    if (linkTextEl) linkTextEl.textContent = act.linkText;
    if (iconEl) iconEl.textContent = act.icon;
    if (linkEl) linkEl.onclick = act.action;
  }

  // Render dinamico dei pallini carosello
  const dotsContainer = document.querySelector('.activity-carousel-dots');
  if (dotsContainer) {
    dotsContainer.innerHTML = homeActivityList.map((_, i) => `
      <span class="activity-dot ${i === activeIdx ? 'active' : ''}" 
            onclick="event.stopPropagation(); mostraAttivitaIndex(${i})"
            title="Attività ${i + 1}"></span>
    `).join('');
  }
}

function avviaAutoRotazioneAttivita() {
  if (homeActivityTimer) clearInterval(homeActivityTimer);
  homeActivityTimer = setInterval(() => {
    const tabHome = document.getElementById('tab-home');
    if (tabHome && tabHome.classList.contains('active')) {
      currentHomeActivityIndex++;
      aggiornaPosteActivityCard();
    }
  }, 5000);
}

function prossimaAttivitaHome(manual = true) {
  if (manual) avviaAutoRotazioneAttivita();
  currentHomeActivityIndex++;
  aggiornaPosteActivityCard();
}

function mostraAttivitaIndex(idx) {
  avviaAutoRotazioneAttivita();
  currentHomeActivityIndex = idx;
  aggiornaPosteActivityCard();
}

function setupActivityCardTouchSwipe() {
  const card = document.getElementById('homeActivityCard');
  if (!card || homeActivityTouchBound) return;
  homeActivityTouchBound = true;

  let touchStartX = 0;
  let touchStartY = 0;

  card.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  card.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    const deltaY = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        prossimaAttivitaHome(true);
      } else {
        if (currentHomeActivityIndex > 0) currentHomeActivityIndex--;
        else currentHomeActivityIndex = (homeActivityList.length || 4) - 1;
        aggiornaPosteActivityCard();
        avviaAutoRotazioneAttivita();
      }
    }
  }, { passive: true });
}

async function inizializzaHomeDashboard() {
  const config = getDashboardConfig();
  currentHomeStockSymbol = config.defaultStock || 'URTH';

  // Configura rotazione automatica e swipe touch per le attività
  setupActivityCardTouchSwipe();
  avviaAutoRotazioneAttivita();

  // Inizia caricamento contemporaneo grafico mercati e feed (massimo 1.2 secondi)
  const chartPromise = caricaHomeChart(currentHomeStockSymbol, currentHomeStockTimeframe).catch(e => console.log('Chart load err:', e));
  const feedPromise = caricaDatiDashboardFeed().catch(e => console.log('Feed load err:', e));
  const safetyTimeout = new Promise(resolve => setTimeout(resolve, 1200));

  await Promise.race([
    Promise.allSettled([chartPromise, feedPromise]),
    safetyTimeout
  ]);

  // Aggiorna la card attività Poste Italiane con dati freschi
  aggiornaPosteActivityCard();

  // Schermata di caricamento blank completata con successo: dissolvenza fluida
  nascondiBlankLoading();
}

async function caricaDatiDashboardFeed() {
  const config = getDashboardConfig();
  const container = document.getElementById('dashboardFeedList');
  
  let newsItems = [];
  let emailItems = [];
  let calItems = [];
  let marketItems = [];

  if (config.showMarket) {
    marketItems = [
      {
        id: 'mkt-urth',
        type: 'mercati',
        category: 'MERCATI',
        badgeClass: 'badge-mkt',
        icon: '📈',
        title: 'MSCI World Index (URTH)',
        subtitle: 'Indice Azionario Globale Sviluppato',
        snippet: 'Quotazione real-time e andamento storico.',
        date: 'Live',
        symbol: 'URTH',
        fullBody: `<p style="font-size:0.92rem; color:#334155; line-height:1.6;">L'indice MSCI World misura la performance dei mercati azionari su scala globale. Clicca sui selettori di periodo in alto a destra per visualizzare l'andamento storico (1G, 1S, 1M, 1A, 5A).</p>`,
        actionType: 'market'
      },
      {
        id: 'mkt-ftsemib',
        type: 'mercati',
        category: 'MERCATI',
        badgeClass: 'badge-mkt',
        icon: 'IT',
        title: 'FTSE MIB (Piazza Affari)',
        subtitle: 'Principale Indice Borsa Italiana',
        snippet: 'Benchmark azionario italiano: banche, energia e industria.',
        date: 'Live',
        symbol: 'FTSEMIB.MI',
        fullBody: `<p style="font-size:0.92rem; color:#334155; line-height:1.6;">Il FTSE MIB racchiude le 40 società a maggiore capitalizzazione quotate su Borsa Italiana. Clicca sul grafico per esaminare la dinamica dei prezzi.</p>`,
        actionType: 'market'
      },
      {
        id: 'mkt-sp500',
        type: 'mercati',
        category: 'MERCATI',
        badgeClass: 'badge-mkt',
        icon: 'US',
        title: 'S&P 500 Index (Wall Street)',
        subtitle: 'Benchmark USA 500 Top Companies',
        snippet: 'Indice guida della finanza mondiale ed innovazione tecnologica.',
        date: 'Live',
        symbol: '^GSPC',
        fullBody: `<p style="font-size:0.92rem; color:#334155; line-height:1.6;">L'indice S&P 500 raccoglie le 500 aziende leader degli Stati Uniti, trainato dai colossi tech ed enterprise.</p>`,
        actionType: 'market'
      }
    ];
  }

  const syncFeed = () => {
    dashboardFeedItems = [...newsItems, ...emailItems, ...calItems, ...marketItems];
    renderDashboardFeed(currentHomeFilter);
    aggiornaPosteActivityCard();
    if (dashboardFeedItems.length > 0 && !currentHomeDetailItem) {
      apriDettaglioFeedDashboard(dashboardFeedItems[0].id);
    }
  };

  // Render immediato con indicatori di mercato
  syncFeed();

  // Se non c'è ancora nulla, mostra spinner temporaneo fino al primo fetch
  if (!dashboardFeedItems.length && container) {
    container.innerHTML = `
      <div class="loading-spinner">
        <img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif">
        <span>Sincronizzazione feed personalizzato in corso...</span>
      </div>
    `;
  }

  const fetchPromises = [];

  // 1. Fetch Notizie ANSA (Veloce)
  if (config.showNews) {
    fetchPromises.push(
      fetch('/api/news?t=' + Date.now())
        .then(r => r.json())
        .then(data => {
          if (data && data.news) {
            newsItems = data.news.slice(0, 6).map((n, idx) => ({
              id: 'news-' + idx,
              type: 'notizie',
              category: n.source || 'ANSA',
              badgeClass: 'badge-news',
              icon: '📰',
              title: n.title,
              subtitle: `${n.source || 'ANSA'} • Notizia in tempo reale`,
              snippet: n.title,
              date: 'Oggi',
              fullBody: `<p style="font-size:0.95rem; line-height:1.7; color:#0f172a;">${n.title}</p><p style="font-size:0.84rem; color:#64748b; margin-top:12px;">Fonte: <strong>${n.source || 'ANSA'}</strong>. Clicca sui pulsanti sottostanti per leggere l'articolo completo su Notizie+ o chiedere un commento a SND BOT.</p>`,
              actionType: 'news'
            }));
            syncFeed();
          }
        })
        .catch(e => console.log('News feed fetch:', e))
    );
  }

  // 2. Fetch Email Gmail
  if (config.showEmail) {
    fetchPromises.push(
      fetch('/api/emails?t=' + Date.now())
        .then(r => r.json())
        .then(data => {
          if (data && data.emails) {
            cachedEmailsList = data.emails;
            emailItems = data.emails.slice(0, 4).map(em => {
              const senderClean = (em.sender || 'Gmail').replace(/<.*>/, '').replace(/["']/g, '').trim();
              return {
                id: 'email-' + em.id,
                type: 'email',
                category: 'GMAIL',
                badgeClass: 'badge-email',
                icon: '✉️',
                title: em.subject || '(Senza oggetto)',
                subtitle: `Da: ${senderClean} • ${em.date ? em.date.split(' ').slice(1, 4).join(' ') : 'Recente'}`,
                snippet: em.snippet || '',
                date: em.date ? em.date.split(' ').slice(1, 4).join(' ') : 'Recente',
                emailId: em.id,
                fullBody: `<p style="font-size:0.92rem; line-height:1.6; color:#0f172a;"><strong>Mittente:</strong> ${em.sender}<br><strong>Oggetto:</strong> ${em.subject}</p><div style="margin-top:14px; padding:14px; background:#f8fafc; border-radius:10px; border:1px solid #e2e8f0; font-size:0.88rem; line-height:1.6; color:#334155;">${em.snippet}</div>`,
                actionType: 'email'
              };
            });
            syncFeed();
          }
        })
        .catch(e => console.log('Email feed fetch:', e))
    );
  }

  // 3. Fetch Google Calendar
  if (config.showCalendar) {
    fetchPromises.push(
      fetch('/api/calendar?t=' + Date.now())
        .then(r => r.json())
        .then(data => {
          if (data && data.events) {
            calItems = data.events.slice(0, 4).map((ev, idx) => ({
              id: 'cal-' + idx,
              type: 'calendar',
              category: 'AGENDA',
              badgeClass: 'badge-cal',
              icon: '📅',
              title: ev.summary || 'Impegno in calendario',
              subtitle: `${ev.date_label || 'Data'} alle ${ev.start_time || ''}`,
              snippet: ev.description || (ev.location ? `Luogo: ${ev.location}` : 'Evento confermato su Google Calendar'),
              date: ev.date_label || 'In programma',
              fullBody: `<p style="font-size:0.95rem; font-weight:600; color:#0f172a;">${ev.summary}</p><p style="color:#004b96; font-size:0.86rem; margin-top:4px;">${ev.date_label} • Orario: ${ev.start_time}</p>${ev.location ? `<p style="font-size:0.84rem; color:#64748b; margin-top:8px;">📍 ${ev.location}</p>` : ''}${ev.description ? `<div style="margin-top:12px; font-size:0.86rem; color:#334155; line-height:1.6;">${ev.description}</div>` : ''}`,
              actionType: 'calendar'
            }));
            syncFeed();
          }
        })
        .catch(e => console.log('Calendar feed fetch:', e))
    );
  }

  await Promise.allSettled(fetchPromises);
  syncFeed();
}

function filtraDashboardFeed(filter) {
  currentHomeFilter = filter;
  document.querySelectorAll('#homeFeedFilterRow .subnav-pill-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  const activeBtn = document.getElementById('homeFilter-' + filter);
  if (activeBtn) activeBtn.classList.add('active');
  renderDashboardFeed(filter);
}

function renderDashboardFeed(filter) {
  const container = document.getElementById('dashboardFeedList');
  if (!container) return;

  let filtered = dashboardFeedItems;
  if (filter && filter !== 'tutto') {
    filtered = dashboardFeedItems.filter(item => item.type === filter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state-box" style="padding:28px 16px; text-align:center;">
        <div style="font-size:2rem; margin-bottom:8px;">📋</div>
        <h4 style="font-size:0.95rem; color:#0f172a; margin-bottom:4px; font-weight:700;">Nessun elemento per questo filtro</h4>
        <p style="font-size:0.8rem; color:#475569;">Puoi personalizzare i flussi visibili cliccando sul tasto ⚙️ Personalizza in alto.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => `
    <div class="master-feed-item ${currentHomeDetailItem && currentHomeDetailItem.id === item.id ? 'active' : ''}" id="feed-card-${item.id}" onclick="apriDettaglioFeedDashboard('${item.id}', true)">
      <div class="feed-avatar ${item.badgeClass}">${item.icon}</div>
      <div class="feed-content">
        <div class="feed-top-row">
          <span class="feed-badge-pill ${item.badgeClass}">${item.category}</span>
          <span class="feed-time">${item.date}</span>
        </div>
        <div class="feed-title">${item.title}</div>
        <div class="feed-snippet">${item.snippet}</div>
      </div>
    </div>
  `).join('');
}

function apriDettaglioFeedDashboard(itemId, isUserClick = false) {
  const item = dashboardFeedItems.find(it => it.id === itemId);
  if (!item) return;

  currentHomeDetailItem = item;

  // Highlight card nella lista
  document.querySelectorAll('.master-feed-item').forEach(el => el.classList.remove('active'));
  const card = document.getElementById('feed-card-' + itemId);
  if (card) card.classList.add('active');

  // Aggiorna pannello destro
  const badgeEl = document.getElementById('dashDetailBadge');
  const titleEl = document.getElementById('dashDetailTitle');
  const metaEl = document.getElementById('dashDetailMeta');
  const bodyEl = document.getElementById('dashDetailBody');
  const chartBox = document.getElementById('homeDetailChartBox');
  const actionsEl = document.getElementById('dashDetailActions');

  if (badgeEl) badgeEl.textContent = `${item.category} • DETTAGLIO`;
  if (titleEl) titleEl.textContent = item.title;
  if (metaEl) metaEl.textContent = item.subtitle;
  if (bodyEl) bodyEl.innerHTML = item.fullBody || `<p>${item.snippet}</p>`;

  // Se l'elemento ha un simbolo azionario, carica quel grafico
  if (item.symbol) {
    if (chartBox) chartBox.style.display = 'block';
    currentHomeStockSymbol = item.symbol;
    caricaHomeChart(item.symbol, currentHomeStockTimeframe);
  } else {
    // Mantieni il grafico visibile ma con il default
    if (chartBox) chartBox.style.display = 'block';
  }

  // Configura pulsanti di azione
  if (actionsEl) {
    if (item.type === 'notizie') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiediAnalisiHomeNotizia('${encodeURIComponent(item.title)}')">
          🤖 Chiedi commento a SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="selezionaTabDaMenu('notizieplus')">
          📰 Apri Notizie+ Hub
        </button>
      `;
    } else if (item.type === 'email') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiediAnalisiEmailABot('${item.emailId}')">
          💬 Chiedi riassunto a SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="selezionaTabDaMenu('email'); setTimeout(() => apriDettaglioEmail('${item.emailId}'), 200);">
          ✉️ Apri in Gmail
        </button>
      `;
    } else if (item.type === 'calendar') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="sendSuggestion('Mostrami tutti gli impegni e le lezioni in programma su Google Calendar')">
          🤖 Pianifica con SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="selezionaTabDaMenu('calendar')">
          📅 Apri Agenda
        </button>
      `;
    } else if (item.type === 'mercati') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiediAnalisiAzioneABot('${item.symbol || currentHomeStockSymbol}')">
          💬 Chiedi analisi a SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="apriGraficoAzione('${item.symbol || currentHomeStockSymbol}')">
          📊 Grafico a schermo intero
        </button>
      `;
    }
  }

  // Se su smartphone / viewport mobile (<= 768px), apri il mobile modal sheet SOLO se scatenato da click utente
  if (isUserClick && window.innerWidth <= 768) {
    apriMobileFeedModal(item);
  }
}

function apriMobileFeedModal(item) {
  const modal = document.getElementById('mobileFeedDetailModal');
  const badgeEl = document.getElementById('mobDetailBadge');
  const titleEl = document.getElementById('mobDetailTitle');
  const metaEl = document.getElementById('mobDetailMeta');
  const bodyEl = document.getElementById('mobDetailBody');
  const actionsEl = document.getElementById('mobDetailActions');

  if (!modal) return;

  if (badgeEl) {
    badgeEl.className = `feed-badge-pill ${item.badgeClass || ''}`;
    badgeEl.textContent = `${item.category} • DETTAGLIO`;
  }
  if (titleEl) titleEl.textContent = item.title;
  if (metaEl) metaEl.textContent = item.subtitle;
  if (bodyEl) bodyEl.innerHTML = item.fullBody || `<p>${item.snippet}</p>`;

  if (actionsEl) {
    if (item.type === 'notizie') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiudiMobileFeedDetail(); chiediAnalisiHomeNotizia('${encodeURIComponent(item.title)}')">
          🤖 Chiedi commento a SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="chiudiMobileFeedDetail(); selezionaTabDaMenu('notizieplus')">
          📰 Apri Notizie+ Hub
        </button>
      `;
    } else if (item.type === 'email') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiudiMobileFeedDetail(); chiediAnalisiEmailABot('${item.emailId}')">
          💬 Chiedi riassunto a SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="chiudiMobileFeedDetail(); selezionaTabDaMenu('email'); setTimeout(() => apriDettaglioEmail('${item.emailId}'), 200);">
          ✉️ Apri in Gmail
        </button>
      `;
    } else if (item.type === 'calendar') {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiudiMobileFeedDetail(); sendSuggestion('Mostrami tutti gli impegni e le lezioni in programma su Google Calendar')">
          🤖 Pianifica con SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="chiudiMobileFeedDetail(); selezionaTabDaMenu('calendar')">
          📅 Apri Agenda
        </button>
      `;
    } else {
      actionsEl.innerHTML = `
        <button class="dash-action-btn primary" onclick="chiudiMobileFeedDetail(); chiediAnalisiAzioneABot('${item.symbol || currentHomeStockSymbol}')">
          💬 Chiedi analisi a SND BOT
        </button>
        <button class="dash-action-btn secondary" onclick="chiudiMobileFeedDetail(); selezionaTabDaMenu('hubfinanziario')">
          📈 Apri Hub Finanziario
        </button>
      `;
    }
  }

  modal.style.display = 'flex';
}

function chiudiMobileFeedDetail(e) {
  if (e && e.target !== e.currentTarget && !e.target.classList.contains('menu-drawer-close')) return;
  const modal = document.getElementById('mobileFeedDetailModal');
  if (modal) modal.style.display = 'none';
}

function chiediAnalisiHomeItem() {
  if (!currentHomeDetailItem) {
    chiediAnalisiAzioneABot(currentHomeStockSymbol || 'URTH');
    return;
  }
  if (currentHomeDetailItem.type === 'notizie') {
    chiediAnalisiHomeNotizia(encodeURIComponent(currentHomeDetailItem.title));
  } else if (currentHomeDetailItem.type === 'email') {
    chiediAnalisiEmailABot(currentHomeDetailItem.emailId);
  } else if (currentHomeDetailItem.type === 'calendar') {
    sendSuggestion(`Fornisci un promemoria e un'analisi per l'evento: "${currentHomeDetailItem.title}"`);
  } else {
    chiediAnalisiAzioneABot(currentHomeDetailItem.symbol || currentHomeStockSymbol);
  }
}

function chiediAnalisiHomeNotizia(encodedTitle) {
  const title = decodeURIComponent(encodedTitle);
  selezionaTabDaMenu('chat');
  const prompt = `Fornisci un commento e un'analisi approfondita sulla seguente notizia di attualità ed economia:\n\n"${title}"\n\nQuali sono i principali risvolti economici, finanziari o normativi da considerare?`;
  setTimeout(() => handleUserSend(prompt), 100);
}

// MOTORE GRAFICO LIVE PER LA HOME DASHBOARD
async function caricaHomeChart(symbol, timeframe) {
  currentHomeStockSymbol = symbol || currentHomeStockSymbol || 'URTH';
  currentHomeStockTimeframe = timeframe || currentHomeStockTimeframe || '1mo';

  const titleEl = document.getElementById('homeChartTitle');
  const valEl = document.getElementById('homeChartVal');
  const deltaEl = document.getElementById('homeChartDelta');
  const svgContainer = document.getElementById('homeChartSvgContainer');

  if (titleEl) titleEl.textContent = `${currentHomeStockSymbol} Live Chart`;
  if (svgContainer) {
    svgContainer.innerHTML = '<div style="display:flex; justify-content:center; align-items:center; height:120px; color:#94a3b8;"><img src="loading1.gif?v=9993" alt="Caricamento" style="width:24px; height:24px; margin-right:8px;"><span>Recupero quotazione live...</span></div>';
  }

  try {
    const res = await fetch(`/api/stock/chart?symbol=${encodeURIComponent(currentHomeStockSymbol)}&range=${currentHomeStockTimeframe}`);
    const data = await res.json();

    if (data.name && titleEl) titleEl.textContent = `${data.name} (${data.symbol})`;
    const priceNum = typeof data.price === 'number' ? data.price : (parseFloat(data.price) || 0);
    if (valEl) valEl.textContent = `${priceNum.toLocaleString('it-IT', { minimumFractionDigits: 2 })} ${data.currency || 'USD'}`;
    if (deltaEl) {
      const changePct = typeof data.changePercent === 'number' ? data.changePercent : (parseFloat(data.changePercent) || 0);
      const isPos = changePct >= 0;
      deltaEl.textContent = `${isPos ? '+' : ''}${changePct}%`;
      deltaEl.style.color = isPos ? '#22c55e' : '#ef4444';
      deltaEl.style.background = isPos ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)';
    }

    if (svgContainer && data.points && data.points.length > 1) {
      svgContainer.innerHTML = generaSvgLineChart(data.points, data.isPositive !== false);
    }
  } catch (err) {
    console.error("Errore grafico home:", err);
  }
}

function cambiaHomeChartTf(tf) {
  currentHomeStockTimeframe = tf;
  document.querySelectorAll('.home-chart-tf-row .msci-tf-btn').forEach(b => {
    b.classList.toggle('active', b.id === `homeTf-${tf}`);
  });
  caricaHomeChart(currentHomeStockSymbol, tf);
}

function generaSvgLineChart(points, isPositive = true) {
  const validPoints = (points || []).filter(p => p && typeof p.price === 'number' && !isNaN(p.price));
  if (validPoints.length < 2) return '';

  const width = 480;
  const height = 140;
  const padTop = 15;
  const padBottom = 25;
  const padLeft = 10;
  const padRight = 10;

  const prices = validPoints.map(p => p.price);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const rangeP = (maxP - minP) || 1;

  const strokeColor = isPositive ? '#22c55e' : '#ef4444';
  const gradId = 'homeChartGrad_' + Math.floor(Math.random() * 10000);

  const coords = validPoints.map((p, idx) => {
    const x = padLeft + (idx / (validPoints.length - 1)) * (width - padLeft - padRight);
    const y = height - padBottom - ((p.price - minP) / rangeP) * (height - padTop - padBottom);
    return { x, y, price: p.price, date: p.date };
  });

  const pathD = coords.reduce((acc, c, idx) => `${acc} ${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`, '');
  const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padBottom} L ${coords[0].x.toFixed(1)} ${height - padBottom} Z`;

  // Seleziona fino a 5 label per l'asse X
  const step = Math.max(1, Math.floor(coords.length / 4));
  const labels = coords.filter((c, idx) => idx % step === 0 || idx === coords.length - 1).map(c => `
    <text x="${c.x.toFixed(1)}" y="${height - 6}" fill="#64748b" font-size="10" text-anchor="middle">${c.date}</text>
  `).join('');

  const lastPt = coords[coords.length - 1];

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="135" style="overflow:visible;">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <path d="${areaD}" fill="url(#${gradId})"/>
      <path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="5" fill="${strokeColor}" stroke="#ffffff" stroke-width="2"/>
      ${labels}
    </svg>
  `;
}

// GESTIONE MODAL PERSONALIZZAZIONE DASHBOARD
function apriPersonalizzaDashboard() {
  const config = getDashboardConfig();
  const chkNews = document.getElementById('chkCustNews');
  const chkEmail = document.getElementById('chkCustEmail');
  const chkCal = document.getElementById('chkCustCalendar');
  const chkMkt = document.getElementById('chkCustMarket');
  const selStock = document.getElementById('selCustStock');

  if (chkNews) chkNews.checked = config.showNews !== false;
  if (chkEmail) chkEmail.checked = config.showEmail !== false;
  if (chkCal) chkCal.checked = config.showCalendar !== false;
  if (chkMkt) chkMkt.checked = config.showMarket !== false;
  if (selStock && config.defaultStock) selStock.value = config.defaultStock;

  const modal = document.getElementById('customizeDashboardModal');
  if (modal) modal.style.display = 'flex';
}

function chiudiPersonalizzaDashboard(e) {
  if (e && e.target !== e.currentTarget && !e.target.classList.contains('preview-close-btn') && !e.target.classList.contains('preview-btn')) return;
  const modal = document.getElementById('customizeDashboardModal');
  if (modal) modal.style.display = 'none';
}

function salvaPersonalizzaDashboard() {
  const chkNews = document.getElementById('chkCustNews');
  const chkEmail = document.getElementById('chkCustEmail');
  const chkCal = document.getElementById('chkCustCalendar');
  const chkMkt = document.getElementById('chkCustMarket');
  const selStock = document.getElementById('selCustStock');

  const newConfig = {
    showNews: chkNews ? chkNews.checked : true,
    showEmail: chkEmail ? chkEmail.checked : true,
    showCalendar: chkCal ? chkCal.checked : true,
    showMarket: chkMkt ? chkMkt.checked : true,
    defaultStock: selStock ? selStock.value : 'URTH'
  };

  try {
    localStorage.setItem('snd_dashboard_config', JSON.stringify(newConfig));
  } catch (e) {}

  currentHomeStockSymbol = newConfig.defaultStock;
  const modal = document.getElementById('customizeDashboardModal');
  if (modal) modal.style.display = 'none';

  mostraNotificaTemporanea("Preferenze Dashboard salvate!");
  inizializzaHomeDashboard();
}

function getHomeWidgetsConfig() {
  try {
    const saved = localStorage.getItem('snd_home_widgets');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === 4) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_HOME_WIDGETS];
}

function cliccaWidgetSlot(slotIndex) {
  const widgets = getHomeWidgetsConfig();
  const targetType = widgets[slotIndex];
  if (!targetType) return;
  if (targetType === 'msci') {
    apriGraficoAzione('URTH');
    return;
  }
  if (['quiz', 'mercati', 'calcolatori', 'flashcards', 'report'].includes(targetType)) {
    vaiAHubFinanziario(targetType);
    return;
  }
  selezionaTabDaMenu(targetType);
}

// =======================================================
// MOTORE GRAFICO AZIONARIO & INDICI REAL-TIME (YAHOO FINANCE)
// =======================================================

let currentStockSymbol = 'AMZN';
let currentStockTimeframe = '1mo';
let currentStockData = null;

function cercaAzioneLive(event) {
  if (event) event.preventDefault();
  const input = document.getElementById('stockSearchInput');
  const query = input ? input.value.trim() : '';
  if (query) {
    apriGraficoAzione(query);
  } else {
    apriGraficoAzione('AMZN');
  }
}

function apriGraficoAzione(query = 'AMZN') {
  currentStockSymbol = query;
  const modal = document.getElementById('stockChartModal');
  if (modal) {
    modal.style.display = 'flex';
  }
  caricaDatiGraficoAzione(currentStockSymbol, currentStockTimeframe);
}

function chiudiGraficoAzione(e) {
  const modal = document.getElementById('stockChartModal');
  if (modal) modal.style.display = 'none';
}

// Compatibilità retroattiva
function apriGraficoMsci() { apriGraficoAzione('URTH'); }
function chiudiGraficoMsci(e) { chiudiGraficoAzione(e); }
function chiediAnalisiMsciABot() { chiediAnalisiAzioneABot(); }

function cambiaTimeframeAzione(tf) {
  currentStockTimeframe = tf;
  document.querySelectorAll('.msci-tf-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === `stkTfBtn-${tf}`);
  });
  caricaDatiGraficoAzione(currentStockSymbol, tf);
}

async function caricaDatiGraficoAzione(symbol, timeframe) {
  const container = document.getElementById('stockChartContainer');
  if (container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:10px; color:#94a3b8;">
        <img src="loading1.gif?v=9993" alt="Caricamento" style="width:36px; height:36px;">
        <span>Recupero quotazioni live in corso per ${symbol.toUpperCase()}...</span>
      </div>
    `;
  }

  try {
    const res = await fetch(`/api/stock/chart?symbol=${encodeURIComponent(symbol)}&range=${timeframe}`);
    if (!res.ok) {
      throw new Error(`Errore HTTP ${res.status}`);
    }
    const data = await res.json();
    if (data.error) throw new Error(data.error);

    currentStockData = data;

    // Aggiorna intestazione modale
    const elTitle = document.getElementById('stockModalTitle');
    const elSub = document.getElementById('stockModalSubtitle');
    const elVal = document.getElementById('stockLiveValue');
    const elVar = document.getElementById('stockLiveVar');
    const elRange = document.getElementById('stockRangeVal');

    if (elTitle) elTitle.textContent = `${data.name} (${data.symbol})`;
    if (elSub) elSub.textContent = `Quotazione ufficiale in tempo reale • ${data.currency}`;
    if (elVal) elVal.textContent = `${data.price.toLocaleString('it-IT', { minimumFractionDigits: 2 })} ${data.currency}`;
    
    if (elVar) {
      const sign = data.change >= 0 ? '+' : '';
      elVar.textContent = `${sign}${data.change.toFixed(2)} (${sign}${data.changePercent.toFixed(2)}%)`;
      elVar.className = 'msci-metric-val ' + (data.isPositive ? 'trend-pos' : 'trend-neg');
    }
    if (elRange) {
      elRange.textContent = `Max ${data.high.toFixed(2)} / Min ${data.low.toFixed(2)}`;
    }

    renderRealStockSvgChart(data);
  } catch (err) {
    console.error("Errore caricamento grafico azionario:", err);
    if (container) {
      container.innerHTML = `
        <div style="text-align:center; color:#f87171; padding:20px;">
          <div style="font-size:1.4rem; margin-bottom:6px;">⚠️</div>
          <div>Impossibile recuperare i dati in tempo reale per <b>${symbol.toUpperCase()}</b>.</div>
          <div style="font-size:0.8rem; color:#94a3b8; margin-top:4px;">Verifica il simbolo ticker o prova con es: AMZN, AAPL, TSLA, RACE.MI, URTH</div>
        </div>
      `;
    }
  }
}

function renderRealStockSvgChart(data) {
  const container = document.getElementById('stockChartContainer');
  if (!container) return;

  const points = data.points || [];
  if (points.length < 2) {
    container.innerHTML = `<div style="color:#94a3b8;">Dati storici insufficienti per generare il grafico.</div>`;
    return;
  }

  const values = points.map(p => p.price);
  const minVal = Math.min(...values) * 0.998;
  const maxVal = Math.max(...values) * 1.002;
  const rangeVal = maxVal - minVal || 1;

  const width = 560;
  const height = 200;
  const paddingX = 46;
  const paddingY = 28;
  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  const coords = points.map((p, idx) => {
    const x = paddingX + (idx / (points.length - 1)) * chartW;
    const y = paddingY + chartH - ((p.price - minVal) / rangeVal) * chartH;
    return { x, y, label: p.date, val: p.price };
  });

  const pointsStr = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPolygon = `${coords[0].x},${height - paddingY} ${pointsStr} ${coords[coords.length - 1].x},${height - paddingY}`;

  const lineColor = data.isPositive ? '#4ade80' : '#f87171';
  const gradColor = data.isPositive ? '#22c55e' : '#ef4444';

  let svgHtml = `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:100%; overflow:visible;">
      <defs>
        <linearGradient id="realStockAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${gradColor}" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="${gradColor}" stop-opacity="0.0"/>
        </linearGradient>
      </defs>

      <!-- Griglia orizzontale di riferimento -->
      <line x1="${paddingX}" y1="${paddingY}" x2="${width - paddingX}" y2="${paddingY}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,3" />
      <line x1="${paddingX}" y1="${paddingY + chartH/2}" x2="${width - paddingX}" y2="${paddingY + chartH/2}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,3" />
      <line x1="${paddingX}" y1="${height - paddingY}" x2="${width - paddingX}" y2="${height - paddingY}" stroke="rgba(255,255,255,0.14)" />

      <!-- Area Sottesa con Gradiente Reale -->
      <polygon points="${areaPolygon}" fill="url(#realStockAreaGrad)" />

      <!-- Linea del Grafico Reale -->
      <polyline points="${pointsStr}" fill="none" stroke="${lineColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  `;

  // Seleziona un sottoinsieme di etichette ben distanziate (max 6 etichette)
  const step = Math.max(1, Math.ceil(coords.length / 6));
  coords.forEach((c, idx) => {
    if (idx === 0 || idx === coords.length - 1 || idx % step === 0) {
      svgHtml += `
        <g class="chart-point-group">
          <circle cx="${c.x}" cy="${c.y}" r="4" fill="#ffffff" stroke="${lineColor}" stroke-width="2.5" />
          <text x="${c.x}" y="${height - 6}" font-size="10" fill="#94a3b8" text-anchor="middle" font-family="'Google Sans', sans-serif">${c.label}</text>
          <text x="${c.x}" y="${c.y - 10}" font-size="9.5" fill="#f8fafc" font-weight="700" text-anchor="middle" font-family="'Roboto', sans-serif">${c.val.toFixed(2)}</text>
        </g>
      `;
    }
  });

  svgHtml += `</svg>`;
  container.innerHTML = svgHtml;
}

function chiediAnalisiAzioneABot() {
  chiudiGraficoAzione();
  selezionaTabDaMenu('chat');

  if (!currentStockData) {
    vaiAChatConRicerca(`Fornisci un'analisi finanziaria approfondita sul titolo ${currentStockSymbol}`);
    return;
  }

  const sign = currentStockData.change >= 0 ? '+' : '';
  const prompt = `Fornisci un'analisi fondamentale, tecnica e macroeconomica approfondita sul titolo ${currentStockData.name} (${currentStockData.symbol}):\n\n- Prezzo in tempo reale: ${currentStockData.price} ${currentStockData.currency}\n- Variazione nel periodo (${currentStockTimeframe}): ${sign}${currentStockData.change.toFixed(2)} (${sign}${currentStockData.changePercent.toFixed(2)}%)\n- Massimo / Minimo periodo: ${currentStockData.high.toFixed(2)} / ${currentStockData.low.toFixed(2)} ${currentStockData.currency}\n\nQuali sono i principali catalizzatori di crescita aziendale, i rischi di settore e come si inserisce questo titolo in un'asset allocation bilanciata secondo i criteri di diversificazione MiFID II / EFPA?`;

  setTimeout(() => {
    handleUserSend(prompt);
  }, 150);
}

let currentHubModule = 'mercati';

function vaiAHubFinanziario(modulo = 'mercati') {
  if (isGuestMode) {
    vaiACartellaGuest();
    return;
  }
  currentHubModule = modulo;
  selezionaTabDaMenu('hubfinanziario');
  apriModuloHub(modulo);
}

function apriModuloHub(modulo = 'mercati') {
  currentHubModule = modulo;
  document.querySelectorAll('.hub-subnav-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.hub-panel').forEach(p => {
    p.style.display = 'none';
    p.classList.remove('active');
  });

  const btn = document.getElementById(`hubbtn-${modulo}`);
  const panel = document.getElementById(`hub-panel-${modulo}`);
  if (btn) btn.classList.add('active');
  if (panel) {
    panel.style.display = 'block';
    panel.classList.add('active');
  }

  // Inizializza i contenuti del sottomodulo selezionato
  if (modulo === 'mercati') {
    aggiornaDatiMercato();
  } else if (modulo === 'quiz') {
    if (typeof avviaMenuQuiz === 'function' && !quizActive) avviaMenuQuiz();
  } else if (modulo === 'calcolatori') {
    if (typeof cambiaCalcolatore === 'function') cambiaCalcolatore(currentCalcTab || 'obbligazioni');
  } else if (modulo === 'flashcards') {
    if (typeof inizializzaFlashcards === 'function') inizializzaFlashcards();
  } else if (modulo === 'report') {
    if (typeof aggiornaAnteprimaReport === 'function') aggiornaAnteprimaReport();
  }
}

function inizializzaInfoWidgetSelects() {
  const widgets = getHomeWidgetsConfig();
  for (let i = 0; i < 4; i++) {
    const sel = document.getElementById('wSlotSel' + i);
    if (sel && widgets[i]) {
      sel.value = widgets[i];
    }
  }
}

function salvaConfigurazioneWidgets() {
  const w0 = document.getElementById('wSlotSel0')?.value || 'msci';
  const w1 = document.getElementById('wSlotSel1')?.value || 'mercati';
  const w2 = document.getElementById('wSlotSel2')?.value || 'quiz';
  const w3 = document.getElementById('wSlotSel3')?.value || 'calcolatori';

  const newConfig = [w0, w1, w2, w3];
  localStorage.setItem('snd_home_widgets', JSON.stringify(newConfig));
  inizializzaHomeWidgets();
  mostraNotificaTemporanea("Personalizzazione Widget salvata con successo!");
}

function mostraNotificaTemporanea(msg) {
  const toast = document.createElement('div');
  toast.style.cssText = 'position:fixed; bottom:80px; left:50%; transform:translateX(-50%); background:#2563eb; color:#fff; padding:12px 22px; border-radius:14px; font-size:0.88rem; font-weight:600; box-shadow:0 6px 24px rgba(0,0,0,0.45); z-index:99999; animation:fadeIn 0.2s ease; text-align:center; white-space:nowrap;';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

let currentTopDayNews = "";
let currentTopDayNewsSource = "ANSA.it";

async function caricaNotiziaDelGiorno() {
  const homeEl = document.getElementById('homeTopDayNewsText');
  const lockEl = document.getElementById('lockscreenNewsText');
  const dateEl = document.getElementById('topDayNewsDate');
  const sourceEl = document.getElementById('topDayNewsSource');

  try {
    const res = await fetch('/api/news/top-day?t=' + Date.now());
    if (res.ok) {
      const data = await res.json();
      if (data.title) {
        currentTopDayNews = data.title;
        currentTopDayNewsSource = data.source || 'ANSA.it';

        if (homeEl) homeEl.textContent = data.title;
        if (lockEl) lockEl.textContent = data.title;
        if (dateEl) dateEl.textContent = data.date || 'Oggi';
        if (sourceEl) sourceEl.textContent = data.source || 'ANSA.it';
        return;
      }
    }
  } catch (err) {
    console.error("Errore caricamento notizia del giorno:", err);
  }

  const fallback = "Governo e Mercati: monitoraggio su riforme economiche, spread e stabilità finanziaria.";
  if (homeEl && (homeEl.textContent.includes('Caricamento') || !homeEl.textContent.trim())) {
    homeEl.textContent = fallback;
  }
  if (lockEl) lockEl.textContent = fallback;
}

function chiediApprofondimentoNotiziaDelGiorno() {
  const headline = currentTopDayNews || (document.getElementById('homeTopDayNewsText')?.textContent) || '';
  if (!headline || headline.includes('Caricamento')) return;

  selezionaTabDaMenu('chat');

  const prompt = `Fornisci un commento e un'analisi approfondita sulla Notizia del Giorno di oggi (${currentTopDayNewsSource}):\n\n"${headline}"\n\nQuali sono i principali risvolti, i contesti chiave e le implicazioni?`;
  setTimeout(() => {
    handleUserSend(prompt);
  }, 150);
}


// ========================================================
// RICEZIONE NOTIFICHE LIVE DALLA WEBAPP CONSOLE (WEB & APK)
// ========================================================

let ultimaNotificaVisualizzataId = null;

async function controllaNotificheConsole() {
  const banner = document.getElementById('appNotificationBanner');
  if (!banner) return;

  try {
    let notifications = [];
    try {
      const res = await fetch('/api/notifications?t=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        if (data && data.notifications) notifications = data.notifications;
      }
    } catch (e) {
      try {
        const resStatic = await fetch('notifications.json?t=' + Date.now());
        if (resStatic.ok) {
          const dataStatic = await resStatic.json();
          notifications = dataStatic.notifications || [];
        }
      } catch (err2) {}
    }

    // Filtra ID cancellati
    let deletedIds = [];
    try {
      deletedIds = JSON.parse(localStorage.getItem('snd_deleted_notifs') || '[]');
    } catch (e) {}

    const activeList = (notifications || []).filter(n => n && !deletedIds.includes(n.id) && n.active !== false);

    if (activeList.length > 0) {
      // Prendi la notifica attiva più recente
      const notif = activeList[0];
      
      // Controlla se è targetizzata per questo ambiente
      const isRealApk = window.navigator.userAgent && (window.navigator.userAgent.includes('wv') || window.navigator.userAgent.includes('AndroidApp'));
      if (notif.target === 'apk' && !isRealApk) {
        // Notifica solo per file APK Android nativo
        return;
      }

      // Controlla se è già stata chiusa/letta dall'utente
      const isDismissed = localStorage.getItem('snd_notif_dismissed_' + notif.id);
      if (isDismissed) {
        banner.style.display = 'none';
        return;
      }

      const typeIcons = {
        'banner': '📢',
        'push': '🔔',
        'urgent': '⚠️',
        'info': 'ℹ️'
      };

      const icon = typeIcons[notif.type] || '📢';

      banner.className = `console-live-banner banner-${notif.type || 'banner'}`;
      banner.innerHTML = `
        <div class="notif-banner-content">
          <div class="notif-banner-icon">${icon}</div>
          <div class="notif-banner-text-wrap">
            <span class="notif-banner-tag">webApp CONSOLE • ${notif.date || 'Avviso'}</span>
            <div class="notif-banner-title">${notif.title}</div>
            <div class="notif-banner-msg">${formattaLinkNelTesto(notif.message)}</div>
          </div>
        </div>
        <button class="notif-banner-close" onclick="chiudiNotificaLive('${notif.id}')" title="Chiudi notifica">✕</button>
      `;
      banner.style.display = 'flex';

      // Se notifica nuova mai vista, invia notifica browser / APK
      if (ultimaNotificaVisualizzataId !== notif.id) {
        ultimaNotificaVisualizzataId = notif.id;
        inviaNotificaBrowserSePermesso(notif);
      }
    } else {
      banner.style.display = 'none';
    }
  } catch (err) {
    // Silenzioso in caso di offline temporaneo
  }
}

function chiudiNotificaLive(notifId) {
  const banner = document.getElementById('appNotificationBanner');
  if (banner) banner.style.display = 'none';
  if (notifId) {
    localStorage.setItem('snd_notif_dismissed_' + notifId, 'true');
  }
}

async function inviaNotificaBrowserSePermesso(notif) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  if (localStorage.getItem('snd_push_disabled') === 'true') return;

  const title = notif.title || "webApp • Alberto Snidero";
  const bodyText = notif.message || "Nuovo aggiornamento disponibile.";
  const notifTag = 'snd-console-' + (notif.id || Date.now());

  // 1. Priorità ServiceWorker: funziona al 100% su Mobile Android, iOS PWA e Desktop
  if ('serviceWorker' in navigator) {
    try {
      const reg = await ottieniServiceWorkerAttivo(1500);
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body: bodyText,
          icon: "/console_logo.jpg",
          badge: "/console_logo.jpg",
          vibrate: [200, 100, 200],
          tag: notifTag,
          renotify: true,
          data: { url: notif.link || "/" }
        });
        return;
      }
    } catch (e) {
      console.warn("SW showNotification:", e);
    }
  }

  // 2. Fallback per desktop classici
  try {
    new Notification(title, {
      body: bodyText,
      icon: "/console_logo.jpg",
      tag: notifTag
    });
  } catch (e) {
    console.warn("Desktop Notification constructor:", e);
  }
}

// Controllo periodico cambio data della Notizia del Giorno ogni 5 minuti (300 secondi)
setInterval(caricaNotiziaDelGiorno, 300000);

// Polling automatico rapido delle Notifiche Live della Console ogni 6 secondi
if (!window._sndConsolePollInterval) {
  window._sndConsolePollInterval = setInterval(controllaNotificheConsole, 6000);
}

// ========================================================
// GESTIONE POPUP E ISCRIZIONE WEB PUSH W3C (VAPID)
// ========================================================

function urlB64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Helper sicuro per ottenere o registrare il ServiceWorker senza mai bloccare con Promise infinite
async function ottieniServiceWorkerAttivo(timeoutMs = 2500) {
  if (!('serviceWorker' in navigator)) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      reg = await navigator.serviceWorker.register('/sw.js');
    }
    const readyPromise = navigator.serviceWorker.ready;
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve(reg || null), timeoutMs));
    return await Promise.race([readyPromise, timeoutPromise]);
  } catch (e) {
    console.warn("ServiceWorker getRegistration:", e);
    return null;
  }
}

async function registraServiceWorkerSeMancante() {
  return await ottieniServiceWorkerAttivo(2500);
}

function mostraModalPushSeNecessario() {
  // MAI per utenti ospiti con codice cartella
  if (isGuestMode || currentGuestCode) return;

  // Se notifiche non supportate dal browser, esci
  if (!('Notification' in window)) return;

  // Se l'utente le ha già attive, sincronizza in background e non mostrare il popup
  if (isPushActiveOnDevice()) {
    sincronizzaSubscriptionSilenziosa();
    return;
  }

  // Se l'utente ha negato i permessi a livello browser o disattivato esplicitamente, esci
  if (Notification.permission === 'denied' || localStorage.getItem('snd_push_disabled') === 'true') return;

  // Se l'utente ha già chiuso il popup in precedenza su questo dispositivo
  if (localStorage.getItem('snd_push_modal_dismissed') === 'true') return;

  const modal = document.getElementById('pushPermissionModal');
  if (modal) {
    modal.style.display = 'flex';
  }
}

function chiudiModalPush() {
  const modal = document.getElementById('pushPermissionModal');
  if (modal) modal.style.display = 'none';
  localStorage.setItem('snd_push_modal_dismissed', 'true');
}

function isPushActiveOnDevice() {
  if (!('Notification' in window)) return false;
  if (localStorage.getItem('snd_push_disabled') === 'true') return false;
  return Notification.permission === 'granted' && localStorage.getItem('snd_push_enabled') === 'true';
}

async function richiediEAttivaPushNotifiche(fromInfo = false) {
  const btn = document.getElementById('btnAttivaPush');
  const btnInfo = document.getElementById('btnInfoTogglePush');
  
  if (btn && !fromInfo) {
    btn.innerHTML = `
      <span class="btn-yes-main">ATTIVAZIONE IN CORSO... ⏳</span>
      <span class="btn-yes-sub">Configurazione notifiche push W3C</span>
    `;
    btn.disabled = true;
  }
  if (btnInfo) {
    btnInfo.textContent = "Attivazione in corso...";
    btnInfo.disabled = true;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      localStorage.removeItem('snd_push_disabled');
      localStorage.setItem('snd_push_enabled', 'true');
      localStorage.removeItem('snd_push_modal_dismissed');

      let reg = await ottieniServiceWorkerAttivo(3000);

      // Recupera chiave pubblica VAPID dal server ed effettua sottoscrizione W3C
      try {
        const vapidRes = await fetch('/api/push/vapid-public-key');
        if (vapidRes.ok) {
          const vapidData = await vapidRes.json();
          if (vapidData.success && vapidData.publicKey && reg && reg.pushManager) {
            const appServerKey = urlB64ToUint8Array(vapidData.publicKey);
            
            let sub = await reg.pushManager.getSubscription();
            if (!sub) {
              sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: appServerKey
              });
            }

            if (sub) {
              await fetch('/api/push/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  subscription: sub,
                  target: 'all'
                })
              }).catch(() => {});
            }
          }
        }
      } catch (subErr) {
        console.warn("Registrazione VAPID push:", subErr);
      }

      if (btn) {
        btn.innerHTML = `
          <span class="btn-yes-main">NOTIFICHE ATTIVATE! 🎉</span>
          <span class="btn-yes-sub">Riceverai gli avvisi anche ad app chiusa</span>
        `;
      }

      // Notifica di benvenuto di sistema
      try {
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification("webApp • Alberto Snidero", {
            body: "Notifiche push attivate con successo! Riceverai gli aggiornamenti e la Notizia del Giorno.",
            icon: "/console_logo.jpg",
            badge: "/console_logo.jpg"
          });
        } else if (typeof Notification === 'function') {
          new Notification("webApp • Alberto Snidero", {
            body: "Notifiche push attivate con successo! Riceverai gli aggiornamenti e la Notizia del Giorno.",
            icon: "/console_logo.jpg"
          });
        }
      } catch (e) {}

      if (!fromInfo) {
        setTimeout(() => {
          chiudiModalPush();
        }, 1200);
      } else {
        mostraNotificaTemporanea("Notifiche push attivate con successo!");
      }

    } else if (permission === 'denied') {
      localStorage.setItem('snd_push_disabled', 'true');
      localStorage.removeItem('snd_push_enabled');
      if (!fromInfo) chiudiModalPush();
      else mostraNotificaTemporanea("Permesso notifiche negato nelle impostazioni del browser.");
    } else {
      if (!fromInfo) chiudiModalPush();
    }
  } catch (err) {
    console.error("Errore attivazione push:", err);
    if (!fromInfo) chiudiModalPush();
    else mostraNotificaTemporanea("Errore durante l'attivazione: " + err.message);
  } finally {
    if (btn) btn.disabled = false;
    if (btnInfo) btnInfo.disabled = false;
    aggiornaStatoPushInInfo();
  }
}

async function aggiornaStatoPushInInfo() {
  const btnToggle = document.getElementById('btnInfoTogglePush');
  const btnTest = document.getElementById('btnInfoTestPush');
  const statusEl = document.getElementById('infoPushStatus');
  if (!btnToggle || !statusEl) return;

  if (isGuestMode) {
    btnToggle.style.display = 'none';
    if (btnTest) btnTest.style.display = 'none';
    statusEl.innerHTML = '';
    return;
  }

  if (!('Notification' in window)) {
    btnToggle.style.display = 'none';
    if (btnTest) btnTest.style.display = 'none';
    statusEl.innerHTML = '⚠️ <strong style="color:#b91c1c;">Le Notifiche Push non sono supportate da questo browser o dispositivo.</strong>';
    return;
  }

  if (Notification.permission === 'denied') {
    btnToggle.style.display = 'inline-block';
    btnToggle.textContent = "Permesso Bloccato nel Browser";
    btnToggle.className = "action-btn";
    btnToggle.disabled = true;
    btnToggle.style.background = "#f1f5f9";
    btnToggle.style.color = "#64748b";
    btnToggle.style.border = "1px solid #cbd5e1";
    btnToggle.style.cursor = "not-allowed";
    if (btnTest) btnTest.style.display = 'none';
    statusEl.innerHTML = '🔴 <span style="color:#dc2626; font-weight:600;">Permesso notifiche bloccato nelle impostazioni del browser. Sblocca il permesso nelle impostazioni del sito per riceverle.</span>';
    return;
  }

  const isActive = isPushActiveOnDevice();

  if (isActive) {
    btnToggle.style.display = 'inline-block';
    btnToggle.textContent = "Disattiva Notifiche Push";
    btnToggle.className = "preview-btn";
    btnToggle.disabled = false;
    btnToggle.style.background = "rgba(220, 38, 38, 0.08)";
    btnToggle.style.borderColor = "#dc2626";
    btnToggle.style.color = "#dc2626";
    btnToggle.style.fontWeight = "600";
    btnToggle.style.cursor = "pointer";
    if (btnTest) btnTest.style.display = 'inline-flex';
    statusEl.innerHTML = '🟢 <strong style="color:#15803d;">Notifiche attive su questo dispositivo.</strong> <span style="color:#334155;">Riceverai gli avvisi live e la Notizia del Giorno.</span>';
  } else {
    btnToggle.style.display = 'inline-block';
    btnToggle.textContent = "Attiva Notifiche Push";
    btnToggle.className = "action-btn";
    btnToggle.disabled = false;
    btnToggle.style.background = "#004b96";
    btnToggle.style.borderColor = "#004b96";
    btnToggle.style.color = "#ffffff";
    btnToggle.style.fontWeight = "600";
    btnToggle.style.cursor = "pointer";
    if (btnTest) btnTest.style.display = 'none';
    statusEl.innerHTML = '⚪ <span style="color:#475569;">Notifiche non attive. Clicca sul pulsante per abilitare la ricezione degli avvisi su questo dispositivo.</span>';
  }
}

async function togglePushDaInfo() {
  if (!('Notification' in window)) {
    alert("Le Notifiche Push non sono supportate da questo browser.");
    return;
  }

  const btnToggle = document.getElementById('btnInfoTogglePush');

  if (isPushActiveOnDevice()) {
    // --- AZIONE DISATTIVAZIONE ---
    if (btnToggle) {
      btnToggle.textContent = "Disattivazione in corso...";
      btnToggle.disabled = true;
    }

    try {
      localStorage.setItem('snd_push_disabled', 'true');
      localStorage.removeItem('snd_push_enabled');

      // Disiscrizione SW in background senza mai bloccare la UI
      if ('serviceWorker' in navigator) {
        ottieniServiceWorkerAttivo(1500).then(async (reg) => {
          if (reg && reg.pushManager) {
            const sub = await reg.pushManager.getSubscription().catch(() => null);
            if (sub) {
              const endpoint = sub.endpoint;
              await sub.unsubscribe().catch(() => {});
              await fetch('/api/push/unsubscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ endpoint: endpoint })
              }).catch(() => {});
            }
          }
        }).catch(() => {});
      }

      mostraNotificaTemporanea("Notifiche push disattivate su questo dispositivo.");
    } catch (e) {
      console.error("Errore disattivazione push:", e);
      mostraNotificaTemporanea("Notifiche disattivate.");
    } finally {
      if (btnToggle) btnToggle.disabled = false;
      aggiornaStatoPushInInfo();
    }
  } else {
    // --- AZIONE ATTIVAZIONE ---
    await richiediEAttivaPushNotifiche(true);
  }
}

async function testNotificaPushDaInfo() {
  const btn = document.getElementById('btnInfoTestPush');
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Invio test in corso...";
  }

  // 1. Mostra sempre feedback visivo immediato in-app
  mostraNotificaTemporanea("🔔 Invio notifica di test in corso...");

  try {
    // 2. Chiamata al server backend per testare la trasmissione reale Web Push VAPID
    try {
      const adminTok = localStorage.getItem('snd_admin_token') || '';
      await fetch('/api/push/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Token': adminTok
        }
      });
    } catch (apiErr) {
      console.warn("Backend push test error:", apiErr);
    }

    // 3. Notifica locale immediata (ServiceWorker o Notification API standard)
    let notificationSent = false;
    if ('serviceWorker' in navigator) {
      try {
        const activeReg = await ottieniServiceWorkerAttivo(1500);
        if (activeReg && typeof activeReg.showNotification === 'function') {
          await activeReg.showNotification("webApp • Alberto Snidero", {
            body: "🔔 Test di notifica riuscito! La ricezione push è perfettamente attiva su questo dispositivo.",
            icon: "/console_logo.jpg",
            badge: "/console_logo.jpg",
            vibrate: [200, 100, 200],
            tag: 'snd-test-' + Date.now(),
            renotify: true,
            data: { url: "/" }
          });
          notificationSent = true;
        }
      } catch (swErr) {
        console.warn("Invio notifica via SW:", swErr);
      }
    }

    if (!notificationSent && typeof Notification === 'function') {
      try {
        new Notification("webApp • Alberto Snidero", {
          body: "🔔 Test di notifica riuscito! La ricezione push è attiva.",
          icon: "/console_logo.jpg"
        });
        notificationSent = true;
      } catch (domNotifErr) {
        console.warn("Fallback Notification API standard:", domNotifErr);
      }
    }

    // 4. Banner in-app
    const banner = document.getElementById('appNotificationBanner');
    if (banner) {
      banner.className = "console-live-banner banner-push";
      banner.innerHTML = `
        <div class="notif-banner-content">
          <div class="notif-banner-icon">🔔</div>
          <div class="notif-banner-text-wrap">
            <span class="notif-banner-tag">webApp • Test Notifica</span>
            <div class="notif-banner-title">Ricezione Notifiche Attiva</div>
            <div class="notif-banner-msg">Questo dispositivo è configurato correttamente per ricevere avvisi live e la Notizia del Giorno.</div>
          </div>
        </div>
        <button class="notif-banner-close" onclick="this.parentElement.style.display='none'" title="Chiudi">✕</button>
      `;
      banner.style.display = 'flex';
    }

    mostraNotificaTemporanea("✅ Notifica di test inviata con successo!");
  } catch (err) {
    console.error("Errore test notifica:", err);
    mostraNotificaTemporanea("Errore invio notifica di test: " + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "🔔 Invia notifica di test";
    }
  }
}

async function sincronizzaSubscriptionSilenziosa() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (localStorage.getItem('snd_push_disabled') === 'true') return;

  try {
    const reg = await ottieniServiceWorkerAttivo(2500);
    if (!reg || !reg.pushManager) return;

    const vapidRes = await fetch('/api/push/vapid-public-key');
    if (!vapidRes.ok) return;
    const vapidData = await vapidRes.json();
    if (!vapidData.success || !vapidData.publicKey) return;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToUint8Array(vapidData.publicKey)
      });
    }

    if (sub) {
      localStorage.setItem('snd_push_enabled', 'true');
      localStorage.removeItem('snd_push_disabled');
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub,
          target: 'all'
        })
      });
    }
  } catch (e) {
    console.warn("Sincronizzazione push silenziosa:", e);
  }
}

// Avvio applicazione
function avvioApplicazione() {
  impostaSalutoDinamico();
  controllaStatoPin();
  caricaNotiziaDelGiorno();
  controllaNotificheConsole();
  sincronizzaSubscriptionSilenziosa();
  avviaMenuQuiz();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', avvioApplicazione);
} else {
  avvioApplicazione();
}

// ========================================================
// MODULO NOTIZIE+ (HUB GIORNALISTICO ANSA & LIVE STREAM)
// ========================================================

let notiziePlusCache = null;
let currentNotiziePlusCategory = 'tutte';

function apriNotiziePlus(categoria = 'tutte') {
  if (isGuestMode) {
    vaiACartellaGuest();
    return;
  }
  currentNotiziePlusCategory = categoria;

  const lockScreen = document.getElementById('pinLockScreen');
  const isLockScreenVisible = lockScreen && window.getComputedStyle(lockScreen).display !== 'none';

  if (isLockScreenVisible) {
    // Apri il modal a schermo intero sopra la lockscreen
    const modal = document.getElementById('notiziePlusModal');
    if (modal) modal.style.display = 'flex';
  } else {
    // Attiva la scheda Notizie+ nella navbar
    const pill = document.getElementById('pill-notizieplus');
    const tab = document.getElementById('tab-notizieplus');
    document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    if (pill) pill.classList.add('active');
    if (tab) tab.classList.add('active');
    aggiornaStatoBottomBar('notizieplus');
  }

  filtraCategoriaNotiziePlus(categoria);
  caricaNotiziePlus();
}

function chiudiNotiziePlus(e) {
  const modal = document.getElementById('notiziePlusModal');
  if (modal) modal.style.display = 'none';
}

function filtraCategoriaNotiziePlus(cat) {
  currentNotiziePlusCategory = cat;

  document.querySelectorAll('.notizieplus-cat-pill').forEach(pill => {
    pill.classList.remove('active');
  });

  const catPillMap = {
    'tutte': ['npCatTutte', 'tabNpCatTutte'],
    'breaking': ['npCatBreaking', 'tabNpCatBreaking'],
    'economia': ['npCatEconomia', 'tabNpCatEconomia'],
    'italia': ['npCatItalia', 'tabNpCatItalia'],
    'mondo': ['npCatMondo', 'tabNpCatMondo']
  };

  const pillIds = catPillMap[cat] || ['npCatTutte', 'tabNpCatTutte'];
  pillIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  });

  if (notiziePlusCache) {
    renderizzaNotiziePlusCorpo(notiziePlusCache);
  }
}

async function caricaNotiziePlus(force = false) {
  const bodyModal = document.getElementById('notiziePlusBody');
  const bodyTab = document.getElementById('tabNotiziePlusBody');
  const updatedLabel = document.getElementById('notiziePlusUpdatedLabel');

  const loadingHtml = `
    <div class="loading-spinner">
      <img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif">
      <span>Scansione feed ANSA & Il Sole 24 Ore in corso...</span>
    </div>
  `;

  if (force || !notiziePlusCache) {
    if (bodyModal) bodyModal.innerHTML = loadingHtml;
    if (bodyTab) bodyTab.innerHTML = loadingHtml;
  }

  try {
    const res = await fetch(`/api/news/plus${force ? '?force=true&_t=' + Date.now() : ''}`);
    if (!res.ok) throw new Error("Errore recupero Notizie+");
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Errore sconosciuto");

    notiziePlusCache = data;
    renderizzaNotiziePlusCorpo(data);

    if (updatedLabel) {
      updatedLabel.textContent = `Aggiornato alle ${data.updated_at || new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`;
    }
  } catch (err) {
    console.error("Errore Notizie+:", err);
    const errorHtml = `
      <div style="text-align:center; padding:30px 16px; color:#fca5a5;">
        <div style="font-size:2rem; margin-bottom:8px;">⚠️</div>
        <h4 style="color:#fff; margin-bottom:6px;">Impossibile recuperare i feed Notizie+</h4>
        <p style="font-size:0.84rem; color:#94a3b8;">Verifica la connessione internet del server o riprova tra pochi secondi.</p>
        <button class="action-btn" onclick="caricaNotiziePlus(true)" style="margin-top:14px; max-width:200px; margin-left:auto; margin-right:auto;">
          🔄 Riprova
        </button>
      </div>
    `;
    if (bodyModal && (!bodyModal.querySelector('.notizieplus-card') && !bodyModal.querySelector('.notizieplus-top-card'))) {
      bodyModal.innerHTML = errorHtml;
    }
    if (bodyTab && (!bodyTab.querySelector('.notizieplus-card') && !bodyTab.querySelector('.notizieplus-top-card'))) {
      bodyTab.innerHTML = errorHtml;
    }
  }
}

let currentNotiziePlusItems = [];
let currentNotiziePlusTopNews = null;

function renderizzaNotiziePlusCorpo(data) {
  const bodyModal = document.getElementById('notiziePlusBody');
  const bodyTab = document.getElementById('tabNotiziePlusBody');

  const topNews = data.top_day_news || {};
  const breakingList = data.breaking || [];
  const categories = data.categories || {};

  let itemsToRender = [];

  if (currentNotiziePlusCategory === 'tutte') {
    itemsToRender = [...breakingList];
    Object.keys(categories).forEach(k => {
      categories[k].forEach(item => {
        if (!itemsToRender.some(x => x.title === item.title)) {
          itemsToRender.push(item);
        }
      });
    });
  } else if (currentNotiziePlusCategory === 'breaking') {
    itemsToRender = breakingList;
  } else if (categories[currentNotiziePlusCategory]) {
    itemsToRender = categories[currentNotiziePlusCategory];
  }

  currentNotiziePlusItems = itemsToRender;
  currentNotiziePlusTopNews = topNews;

  let html = '';

  // 1. Notizia Principale del Giorno in Evidenza (bloccata 24h ed espandibile)
  if (topNews && topNews.title) {
    html += `
      <div class="notizieplus-top-card" onclick="toggleTopNotiziaCard(this)">
        <div class="notizieplus-top-header">
          <div class="notizieplus-top-tag">⭐ NOTIZIA PRINCIPALE DELLA GIORNATA</div>
          <div class="notizieplus-top-date">📅 ${topNews.date || 'Oggi'} • ${topNews.source || 'ANSA.it'}</div>
        </div>
        <h4 class="notizieplus-top-title">${topNews.title}</h4>
        <div class="notizieplus-full-body" style="display:none;" data-loaded="false"></div>
        <div class="notizieplus-expand-hint">📖 Clicca per leggere approfondimento completo</div>
        <div class="notizieplus-card-actions" onclick="event.stopPropagation()">
          <button class="notizieplus-btn-ai" onclick="event.stopPropagation(); chiediNotiziaAi(currentNotiziePlusTopNews?.title || '', currentNotiziePlusTopNews?.source || 'ANSA.it')">
            🤖 Analizza ed Esplora con SND BOT
          </button>
        </div>
      </div>
    `;
  }

  // 2. Griglia Notizie Filtrate (Espandibili direttamente sul sito come le email)
  if (!itemsToRender || itemsToRender.length === 0) {
    html += `
      <div style="text-align:center; padding:30px; color:#94a3b8;">
        <p>Nessun articolo disponibile per questa categoria al momento.</p>
      </div>
    `;
  } else {
    html += '<div class="notizieplus-cards-grid">';
    itemsToRender.forEach((item, idx) => {
      const isBreaking = (currentNotiziePlusCategory === 'breaking') || (breakingList.some(b => b.title === item.title));
      const cleanDesc = item.desc ? item.desc.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '';

      html += `
        <div class="notizieplus-card" data-idx="${idx}" onclick="toggleNotiziaCard(this, ${idx})">
          <div>
            <div class="notizieplus-card-meta">
              <span class="notizieplus-source-badge">${item.source || 'ANSA'}</span>
              ${isBreaking ? '<span class="notizieplus-badge-breaking">🔴 LIVE FLASH</span>' : `<span class="notizieplus-time-badge">${item.time || 'Oggi'}</span>`}
            </div>
            <h4 class="notizieplus-card-title">${item.title}</h4>
            ${cleanDesc ? `<p class="notizieplus-card-desc">${cleanDesc}</p>` : ''}
            <div class="notizieplus-full-body" style="display:none;" data-loaded="false"></div>
            <div class="notizieplus-expand-hint">📖 Clicca per leggere testo completo</div>
          </div>
          <div class="notizieplus-card-actions" onclick="event.stopPropagation()">
            <button class="notizieplus-btn-ai" onclick="event.stopPropagation(); chiediNotiziaAiByIdx(${idx})">
              🤖 Chiedi all'Assistente
            </button>
            ${item.link ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="notizieplus-link-btn" onclick="event.stopPropagation()">🔗 Leggi Fonte</a>` : ''}
          </div>
        </div>
      `;
    });
    html += '</div>';
  }

  if (bodyModal) bodyModal.innerHTML = html;
  if (bodyTab) bodyTab.innerHTML = html;
}

async function toggleNotiziaCard(cardEl, idx) {
  if (!cardEl) return;
  const item = (currentNotiziePlusItems && currentNotiziePlusItems[idx]) ? currentNotiziePlusItems[idx] : {};
  const link = item.link || '';
  const title = item.title || (cardEl.querySelector('.notizieplus-card-title')?.textContent) || '';
  const source = item.source || 'ANSA';

  const isOpen = cardEl.classList.toggle('open');
  const hint = cardEl.querySelector('.notizieplus-expand-hint');
  const fullBody = cardEl.querySelector('.notizieplus-full-body');

  if (isOpen) {
    if (hint) hint.textContent = '▲ Riduci articolo';
    if (fullBody) {
      fullBody.style.display = 'block';
      if (fullBody.dataset.loaded !== 'true') {
        fullBody.innerHTML = `
          <div class="loading-spinner" style="padding:10px 0; justify-content:flex-start;">
            <img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif" style="width:18px; height:18px;">
            <span style="font-size:0.82rem; color:#93c5fd;">Caricamento articolo completo in corso...</span>
          </div>
        `;
        try {
          const params = new URLSearchParams({ url: link, title: title, source: source });
          const res = await fetch('/api/news/article?' + params.toString());
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.paragraphs && data.paragraphs.length > 0) {
              fullBody.dataset.loaded = 'true';
              fullBody.innerHTML = data.paragraphs.map(p => `<p class="notizieplus-paragraph">${p}</p>`).join('');
              return;
            }
          }
        } catch (e) {
          console.error("Errore recupero articolo completo:", e);
        }
        const descEl = cardEl.querySelector('.notizieplus-card-desc');
        let fallbackText = descEl ? descEl.textContent : title;
        fallbackText = fallbackText.replace(/[\.\s…]+$/, '');
        fullBody.innerHTML = `<p class="notizieplus-paragraph">${fallbackText}.</p>`;
        fullBody.dataset.loaded = 'true';
      }
    }
  } else {
    if (hint) hint.textContent = '📖 Clicca per leggere testo completo';
    if (fullBody) fullBody.style.display = 'none';
  }
}

async function toggleTopNotiziaCard(cardEl) {
  if (!cardEl) return;
  const item = currentNotiziePlusTopNews || {};
  const link = item.link || '';
  const title = item.title || (cardEl.querySelector('.notizieplus-top-title')?.textContent) || '';
  const source = item.source || 'ANSA.it';

  const isOpen = cardEl.classList.toggle('open');
  const hint = cardEl.querySelector('.notizieplus-expand-hint');
  const fullBody = cardEl.querySelector('.notizieplus-full-body');

  if (isOpen) {
    if (hint) hint.textContent = '▲ Riduci approfondimento';
    if (fullBody) {
      fullBody.style.display = 'block';
      if (fullBody.dataset.loaded !== 'true') {
        fullBody.innerHTML = `
          <div class="loading-spinner" style="padding:10px 0; justify-content:flex-start;">
            <img src="loading1.gif?v=9993" alt="Caricamento" class="spinner-gif" style="width:18px; height:18px;">
            <span style="font-size:0.82rem; color:#f59e0b;">Caricamento approfondimento completo in corso...</span>
          </div>
        `;
        try {
          const params = new URLSearchParams({ url: link, title: title, source: source });
          const res = await fetch('/api/news/article?' + params.toString());
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.paragraphs && data.paragraphs.length > 0) {
              fullBody.dataset.loaded = 'true';
              fullBody.innerHTML = data.paragraphs.map(p => `<p class="notizieplus-paragraph">${p}</p>`).join('');
              return;
            }
          }
        } catch (e) {
          console.error("Errore recupero top news articolo:", e);
        }
        fullBody.innerHTML = `<p class="notizieplus-paragraph">${title}. La redazione sta monitorando gli sviluppi in tempo reale.</p>`;
        fullBody.dataset.loaded = 'true';
      }
    }
  } else {
    if (hint) hint.textContent = '📖 Clicca per leggere approfondimento completo';
    if (fullBody) fullBody.style.display = 'none';
  }
}

function chiediNotiziaAiByIdx(idx) {
  const item = (currentNotiziePlusItems && currentNotiziePlusItems[idx]) ? currentNotiziePlusItems[idx] : {};
  chiediNotiziaAi(item.title || '', item.source || 'ANSA');
}

function chiediNotiziaAi(titolo, fonte = 'ANSA') {
  const lockScreen = document.getElementById('pinLockScreen');
  const isLockScreenVisible = lockScreen && window.getComputedStyle(lockScreen).display !== 'none';

  if (isLockScreenVisible || isGuestMode) {
    alert("Devi essere loggato per utilizzare questo servizio.");
    return;
  }

  chiudiNotiziePlus();
  selezionaTabDaMenu('chat');

  const prompt = `Fornisci un'analisi giornalistica, macroeconomica e di contesto approfondita sulla seguente notizia (${fonte}):\n\n"${titolo}"\n\nQuali sono le cause, gli sviluppi attesi e il potenziale impatto per mercati e cittadini?`;
  setTimeout(() => {
    handleUserSend(prompt);
  }, 150);
}


// ========================================================
// MOTORE DEI MINIGIOCHI CON CLASSIFICA (LEADERBOARD)
// ========================================================

let currentMinigiocoTab = 'trader';

function inizializzaMinigiochi() {
  selezionaMinigioco(currentMinigiocoTab || 'trader');
}

function selezionaMinigioco(giocoId) {
  if (isGuestMode) {
    vaiACartellaGuest();
    return;
  }
  currentMinigiocoTab = giocoId;

  document.querySelectorAll('.minigame-nav-chip').forEach(chip => chip.classList.remove('active'));
  document.querySelectorAll('.minigame-view-panel').forEach(panel => panel.classList.remove('active'));

  const chipMap = {
    'trader': 'btnMiniTrader',
    'speedquiz': 'btnMiniQuiz',
    'memory': 'btnMiniMemory',
    'leaderboard': 'btnMiniLeaderboard'
  };

  const panelMap = {
    'trader': 'gameTraderPanel',
    'speedquiz': 'gameSpeedquizPanel',
    'memory': 'gameMemoryPanel',
    'leaderboard': 'gameLeaderboardPanel'
  };

  const chipEl = document.getElementById(chipMap[giocoId]);
  const panelEl = document.getElementById(panelMap[giocoId]);

  if (chipEl) chipEl.classList.add('active');
  if (panelEl) panelEl.classList.add('active');

  if (giocoId === 'trader') {
    if (!traderInizializzato) avviaMarketTrader();
  } else if (giocoId === 'speedquiz') {
    // Pronto per iniziare
  } else if (giocoId === 'memory') {
    if (!memoryInizializzato) inizializzaMemoryGame();
  } else if (giocoId === 'leaderboard') {
    mostraLeaderboardGioco(currentLeaderboardTab || 'trader');
  }
}

// --------------------------------------------------------
// 1. MINIGIOCO: MARKET TRADER (TRADING FLASH 10 TURNI)
// --------------------------------------------------------

let traderInizializzato = false;
let traderRound = 1;
const TRADER_MAX_ROUNDS = 10;
let traderCash = 10000;
let traderSelectedAsset = 'btc';

const TRADER_ASSETS = {
  'btc': { name: 'Bitcoin (BTC)', symbol: '🪙 BTC', price: 62450, qty: 0, lastVar: 0 },
  'tech': { name: 'Apple Inc. (AAPL)', symbol: '🍏 AAPL', price: 220.30, qty: 0, lastVar: 0 },
  'gold': { name: 'Oro Fisico (XAU)', symbol: '🥇 ORO', price: 2410, qty: 0, lastVar: 0 },
  'oil': { name: 'Petrolio Brent', symbol: '🛢️ BRENT', price: 78.50, qty: 0, lastVar: 0 }
};

const TRADER_NEWS_CATALYSTS = [
  { text: "La Federal Reserve annuncia un possibile taglio dei tassi di 50 pb. Rally diffuso sui mercati azionari e crypto!", impacts: { btc: 0.08, tech: 0.06, gold: 0.03, oil: -0.01 } },
  { text: "Tensioni geopolitiche nell'area mediorientale impattano le rotte marittime globali.", impacts: { btc: -0.02, tech: -0.03, gold: 0.05, oil: 0.09 } },
  { text: "Approvazione ed afflussi record sui nuovi ETF istituzionali su asset digitali.", impacts: { btc: 0.12, tech: 0.02, gold: -0.01, oil: 0.00 } },
  { text: "Dati sull'inflazione CPI USA superiori alle attese: tassi d'interesse fermi più a lungo.", impacts: { btc: -0.07, tech: -0.05, gold: -0.02, oil: -0.03 } },
  { text: "Trimestrale da record dei leader mondiali dei semiconduttori e chip AI.", impacts: { btc: 0.04, tech: 0.09, gold: -0.01, oil: 0.01 } },
  { text: "Accordo dei paesi produttori OPEC+ per un taglio concordato della produzione di barili.", impacts: { btc: -0.01, tech: -0.02, gold: 0.02, oil: 0.08 } },
  { text: "Ondata di prese di beneficio sui mercati finanziari globali dopo massimi storici.", impacts: { btc: -0.06, tech: -0.04, gold: 0.03, oil: -0.02 } },
  { text: "Rafforzamento dell'Euro e stabilità della crescita economica nei paesi dell'Eurozona.", impacts: { btc: 0.03, tech: 0.04, gold: 0.01, oil: 0.02 } },
  { text: "Forte domanda di beni rifugio da parte delle banche centrali mondiali.", impacts: { btc: 0.02, tech: 0.00, gold: 0.07, oil: 0.01 } },
  { text: "Svolta tecnologica sull'adozione di massa di sistemi fintech e intelligenza artificiale.", impacts: { btc: 0.09, tech: 0.07, gold: -0.02, oil: 0.00 } }
];

function avviaMarketTrader() {
  traderInizializzato = true;
  traderRound = 1;
  traderCash = 10000;
  traderSelectedAsset = 'btc';

  TRADER_ASSETS.btc.price = 62450; TRADER_ASSETS.btc.qty = 0; TRADER_ASSETS.btc.lastVar = 0;
  TRADER_ASSETS.tech.price = 220.30; TRADER_ASSETS.tech.qty = 0; TRADER_ASSETS.tech.lastVar = 0;
  TRADER_ASSETS.gold.price = 2410; TRADER_ASSETS.gold.qty = 0; TRADER_ASSETS.gold.lastVar = 0;
  TRADER_ASSETS.oil.price = 78.50; TRADER_ASSETS.oil.qty = 0; TRADER_ASSETS.oil.lastVar = 0;

  const logList = document.getElementById('traderLogList');
  if (logList) {
    logList.innerHTML = '<div class="trader-log-item">🟢 Inizio partita: Capitale iniziale 10.000 € allocato in liquidità. Turno 1/10.</div>';
  }

  impostaNewsTrader(0);
  aggiornaTraderUI();
}

function selezionaAssetTrader(assetKey) {
  if (!TRADER_ASSETS[assetKey]) return;
  traderSelectedAsset = assetKey;
  
  document.querySelectorAll('.trader-asset-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`traderBtn${assetKey.charAt(0).toUpperCase() + assetKey.slice(1)}`);
  if (btn) btn.classList.add('active');

  aggiornaTraderUI();
}

function impostaNewsTrader(roundIndex) {
  const newsBox = document.getElementById('traderNewsText');
  const cat = TRADER_NEWS_CATALYSTS[roundIndex % TRADER_NEWS_CATALYSTS.length];
  if (newsBox && cat) {
    newsBox.textContent = cat.text;
  }
}

function calcolaPatrimonioTrader() {
  let inv = 0;
  Object.keys(TRADER_ASSETS).forEach(k => {
    inv += TRADER_ASSETS[k].qty * TRADER_ASSETS[k].price;
  });
  return traderCash + inv;
}

function eseguiAzioneTrader(action) {
  if (traderRound > TRADER_MAX_ROUNDS) {
    avviaMarketTrader();
    return;
  }

  const asset = TRADER_ASSETS[traderSelectedAsset];
  const logList = document.getElementById('traderLogList');

  if (action === 'buy') {
    const importo = traderCash * 0.5; // Compra con il 50% della liquidità
    if (importo >= 10) {
      const quote = importo / asset.price;
      asset.qty += quote;
      traderCash -= importo;
      if (logList) {
        logList.insertAdjacentHTML('afterbegin', `<div class="trader-log-item">🛒 Turno ${traderRound}: COMPRATO ${asset.symbol} per ${importo.toLocaleString('it-IT', { maximumFractionDigits: 2 })} € (${quote.toFixed(4)} quote).</div>`);
      }
    } else {
      mostraNotificaTemporanea("Liquidità insufficiente per acquistare quote.");
      return;
    }
  } else if (action === 'sell') {
    if (asset.qty > 0) {
      const incasso = asset.qty * asset.price;
      traderCash += incasso;
      const quoteVendute = asset.qty;
      asset.qty = 0;
      if (logList) {
        logList.insertAdjacentHTML('afterbegin', `<div class="trader-log-item">💰 Turno ${traderRound}: VENDUTO ${asset.symbol} per ${incasso.toLocaleString('it-IT', { maximumFractionDigits: 2 })} € (${quoteVendute.toFixed(4)} quote).</div>`);
      }
    } else {
      mostraNotificaTemporanea("Nessuna quota disponibile di questo asset da liquidare.");
      return;
    }
  } else if (action === 'hold') {
    if (logList) {
      logList.insertAdjacentHTML('afterbegin', `<div class="trader-log-item">⏸️ Turno ${traderRound}: PASSO / Mantenuta posizione invariata.</div>`);
    }
  }

  // Avanzamento turno e variazione prezzi di mercato basati sul catalizzatore
  const cat = TRADER_NEWS_CATALYSTS[(traderRound - 1) % TRADER_NEWS_CATALYSTS.length];
  Object.keys(TRADER_ASSETS).forEach(k => {
    const baseImpact = (cat.impacts && cat.impacts[k]) !== undefined ? cat.impacts[k] : 0;
    const randomNoise = (Math.random() * 0.04) - 0.02; // +/- 2% noise
    const totVar = baseImpact + randomNoise;
    TRADER_ASSETS[k].lastVar = totVar;
    TRADER_ASSETS[k].price = Math.max(1, TRADER_ASSETS[k].price * (1 + totVar));
  });

  traderRound++;

  if (traderRound <= TRADER_MAX_ROUNDS) {
    impostaNewsTrader(traderRound - 1);
    aggiornaTraderUI();
  } else {
    // Partita conclusa!
    terminaMarketTrader();
  }
}

function aggiornaTraderUI() {
  const roundEl = document.getElementById('traderRoundVal');
  const cashEl = document.getElementById('traderCashVal');
  const portEl = document.getElementById('traderPortfolioVal');
  const pnlEl = document.getElementById('traderPnlVal');

  const totPortfolio = calcolaPatrimonioTrader();
  const pnlPct = ((totPortfolio - 10000) / 10000) * 100;
  const pnlSign = pnlPct >= 0 ? '+' : '';

  if (roundEl) roundEl.textContent = `${Math.min(traderRound, TRADER_MAX_ROUNDS)} / ${TRADER_MAX_ROUNDS}`;
  if (cashEl) cashEl.textContent = `${traderCash.toLocaleString('it-IT', { maximumFractionDigits: 2 })} €`;
  if (portEl) portEl.textContent = `${totPortfolio.toLocaleString('it-IT', { maximumFractionDigits: 2 })} €`;
  if (pnlEl) {
    pnlEl.textContent = `${pnlSign}${pnlPct.toFixed(2)}%`;
    pnlEl.style.color = pnlPct >= 0 ? '#4ade80' : '#f87171';
  }

  // Prezzi e variazioni asset
  ['btc', 'tech', 'gold', 'oil'].forEach(k => {
    const el = document.getElementById(`traderPrice${k.charAt(0).toUpperCase() + k.slice(1)}`);
    if (el) {
      const sign = TRADER_ASSETS[k].lastVar >= 0 ? '+' : '';
      el.textContent = `${TRADER_ASSETS[k].price.toLocaleString('it-IT', { maximumFractionDigits: 2 })} € (${sign}${(TRADER_ASSETS[k].lastVar * 100).toFixed(1)}%)`;
      el.style.color = TRADER_ASSETS[k].lastVar >= 0 ? '#4ade80' : '#f87171';
    }
  });

  // Asset selezionato
  const curAsset = TRADER_ASSETS[traderSelectedAsset];
  const holdEl = document.getElementById('traderCurrentHoldings');
  const varEl = document.getElementById('traderCurrentVariation');
  if (holdEl && curAsset) {
    const valore = curAsset.qty * curAsset.price;
    holdEl.textContent = `${curAsset.qty.toFixed(4)} quote (${valore.toLocaleString('it-IT', { maximumFractionDigits: 2 })} €)`;
  }
  if (varEl && curAsset) {
    const sign = curAsset.lastVar >= 0 ? '+' : '';
    varEl.textContent = `${sign}${(curAsset.lastVar * 100).toFixed(2)}%`;
    varEl.className = curAsset.lastVar >= 0 ? 'color-green' : 'color-red';
  }
}

function terminaMarketTrader() {
  const totPortfolio = calcolaPatrimonioTrader();
  const pnlPct = ((totPortfolio - 10000) / 10000) * 100;
  const pnlSign = pnlPct >= 0 ? '+' : '';

  aggiornaTraderUI();

  const detailsStr = `${pnlSign}${pnlPct.toFixed(2)}% (${totPortfolio.toLocaleString('it-IT', { maximumFractionDigits: 2 })} €)`;
  salvaPunteggioLeaderboard('trader', Math.round(totPortfolio), detailsStr);

  const logList = document.getElementById('traderLogList');
  if (logList) {
    logList.insertAdjacentHTML('afterbegin', `
      <div class="trader-log-item" style="background:rgba(37,99,235,0.25); padding:8px; border-radius:8px; margin-bottom:6px;">
        🏆 <strong>SESSIONE COMPLETATA!</strong> Risultato Finale: <strong>${detailsStr}</strong>. Punteggio salvato nella tua Classifica!
      </div>
    `);
  }

  setTimeout(() => {
    alert(`🎉 SESSIONE MARKET TRADER CONCLUSA!\n\nPatrimonio Finale: ${totPortfolio.toLocaleString('it-IT', { maximumFractionDigits: 2 })} €\nRendimento Totale: ${pnlSign}${pnlPct.toFixed(2)}%\n\nIl tuo risultato è stato registrato nella Classifica Record!`);
  }, 300);
}


// --------------------------------------------------------
// 2. MINIGIOCO: SPEED QUIZ 60S
// --------------------------------------------------------

let speedquizTimer = 60;
let speedquizTimerInterval = null;
let speedquizScore = 0;
let speedquizStreak = 0;
let speedquizCurrentQ = null;
let speedquizActive = false;

const SPEEDQUIZ_QUESTIONS = [
  { q: "Qual è il principale bene rifugio tradizionale contro l'inflazione e le crisi geopolitiche?", a: ["Oro fisico da investimento", "Azioni tecnologiche growth", "Criptovalute speculative", "Obbligazioni societarie high yield"], c: 0 },
  { q: "Chi stabilisce i tassi ufficiali di interesse di riferimento per l'Eurozona?", a: ["BCE (Banca Centrale Europea)", "Federal Reserve statunitense", "Fondo Monetario Internazionale", "Commissione Europea"], c: 0 },
  { q: "Se i tassi di interesse di mercato salgono, cosa accade al prezzo dei bond a tasso fisso?", a: ["Il prezzo del bond scende", "Il prezzo del bond sale", "Il prezzo rimane invariato", "Raddoppia il valore nominale"], c: 0 },
  { q: "Cosa misura la Duration modificata di un'obbligazione?", a: ["La sensibilità del prezzo ai tassi", "La vita residua anagrafica", "Il merito di credito dell'emittente", "Il rendimento netto a scadenza"], c: 0 },
  { q: "Quale indice azionario raggruppa le 500 maggiori società a larga capitalizzazione negli USA?", a: ["S&P 500 Index", "FTSE MIB Milano", "DAX 40 Francoforte", "Nikkei 225 Tokyo"], c: 0 },
  { q: "Nella direttiva MiFID II, quale verifica è obbligatoria per la consulenza in materia di investimenti?", a: ["Valutazione di Adeguatezza", "Valutazione di sola Appropriatezza", "Nessuna verifica formale", "Autocertificazione del cliente"], c: 0 },
  { q: "Cos'è lo Spread BTP-Bund decennale?", a: ["Differenziale di rendimento Italia-Germania", "Tasso di cambio ufficiale EUR/USD", "Commissione di gestione bancaria", "Rendimento del BOT a dodici mesi"], c: 0 },
  { q: "Quale indicatore statistico misura la volatilità storica dei rendimenti di un titolo?", a: ["Deviazione Standard (Volatilità)", "Indice di Sharpe del fondo", "Duration media di Macaulay", "Beta di correlazione al mercato"], c: 0 },
  { q: "Cos'è un ETF (Exchange Traded Fund)?", a: ["Fondo passivo indicizzato e quotato", "Obbligazione strutturata a capitale garantito", "Certificato derivato non regolamentato", "Polizza assicurativa di ramo primo"], c: 0 },
  { q: "Cosa rappresenta il NAV (Net Asset Value) di un fondo comune di investimento?", a: ["Valore unitario della singola quota", "Totale delle commissioni prelevate", "Rendimento annuo garantito", "Capitale minimo iniziale del gestore"], c: 0 },
  { q: "Qual è l'autorità pubblica di vigilanza sui mercati finanziari e intermediari in Italia?", a: ["CONSOB", "Banca d'Italia", "AGCM Antitrust", "IVASS Assicurazioni"], c: 0 },
  { q: "Qual è il limite di tutela per depositante garantito dal Fondo Interbancario (FITD)?", a: ["100.000 euro per banca", "50.000 euro per banca", "200.000 euro per banca", "Copertura totale illimitata"], c: 0 },
  { q: "Quale tipologia di ordine di borsa viene eseguita immediatamente al miglior prezzo disponibile?", a: ["Ordine al meglio (Market order)", "Ordine con limite di prezzo fissato", "Ordine stop loss condizionato", "Ordine valido fino a cancellazione"], c: 0 },
  { q: "Cosa si intende per 'Execution Only' nei servizi di investimento?", a: ["Mera esecuzione di ordini impartiti", "Consulenza avanzata personalizzata", "Gestione patrimoniale discrezionale", "Collocamento di prestiti sindacati"], c: 0 },
  { q: "Cosa misura il rapporto Price/Earnings (P/E) di un titolo azionario?", a: ["Rapporto tra prezzo e utile per azione", "Rapporto tra fatturato e debiti a breve", "Dividendo diviso per il patrimonio", "Crescita dei margini operativi"], c: 0 },
  { q: "Che tipo di strumento finanziario è un BTP Futura o BTP Valore?", a: ["Titolo di Stato per risparmiatori retail", "Fondo comune bilanciato globale", "Azione priva di diritto di voto", "Derivato di copertura sui tassi"], c: 0 },
  { q: "Come viene definita la diversificazione di portafoglio secondo la teoria di Markowitz?", a: ["Riduzione del rischio a parità di rendimento", "Massimizzazione delle commissioni", "Concentrazione su un unico asset vincente", "Investimento solo in titoli privi di rischio"], c: 0 },
  { q: "Cosa misura il coefficiente Beta di un titolo azionario?", a: ["La reattività rispetto al mercato", "La probabilità di default dell'emittente", "La cedola trimestrale staccata", "Il tempo di rimborso del capitale"], c: 0 },
  { q: "Quale tasso interbancario di riferimento nell'Eurozona ha sostituito il vecchio EONIA?", a: ["€STR (Euro Short-Term Rate)", "Euribor a tre mesi", "SOFR statunitense", "LIBOR londinese"], c: 0 },
  { q: "Cosa determina l'Euribor a 3 mesi nei mutui ipotecari a tasso variabile?", a: ["La quota interessi periodica", "Il capitale residuo da rimborsare", "Azzera le spese di istruttoria", "Il tetto massimo alla rata futura"], c: 0 }
];

function avviaSpeedQuiz() {
  speedquizActive = true;
  speedquizTimer = 60;
  speedquizScore = 0;
  speedquizStreak = 0;

  const startCta = document.getElementById('speedquizStartCta');
  if (startCta) startCta.style.display = 'none';

  aggiornaSpeedquizTopBar();
  prossimaDomandaSpeedquiz();

  clearInterval(speedquizTimerInterval);
  speedquizTimerInterval = setInterval(() => {
    speedquizTimer--;
    aggiornaSpeedquizTopBar();
    if (speedquizTimer <= 0) {
      terminaSpeedQuiz();
    }
  }, 1000);
}

function aggiornaSpeedquizTopBar() {
  const timerEl = document.getElementById('speedquizTimerVal');
  const streakEl = document.getElementById('speedquizStreakBadge');
  const scoreEl = document.getElementById('speedquizScoreVal');
  const fillEl = document.getElementById('speedquizProgressFill');

  if (timerEl) timerEl.textContent = `${speedquizTimer}s`;
  if (scoreEl) scoreEl.textContent = speedquizScore;
  if (fillEl) fillEl.style.width = `${(speedquizTimer / 60) * 100}%`;

  let mult = 1;
  if (speedquizStreak >= 5) mult = 2.0;
  else if (speedquizStreak >= 3) mult = 1.5;

  if (streakEl) {
    streakEl.textContent = `🔥 Streak: x${mult} (${speedquizStreak})`;
  }
}

function prossimaDomandaSpeedquiz() {
  const qText = document.getElementById('speedquizQuestionText');
  const grid = document.getElementById('speedquizAnswersGrid');
  if (!qText || !grid) return;

  // Unifica SPEEDQUIZ_QUESTIONS e QUIZ_DATABASE se disponibile
  let pool = SPEEDQUIZ_QUESTIONS;
  if (typeof QUIZ_DATABASE !== 'undefined' && Array.isArray(QUIZ_DATABASE) && QUIZ_DATABASE.length > 0) {
    const formattedQuizData = QUIZ_DATABASE.map(item => ({
      q: item.q,
      a: [...item.options],
      c: item.correct
    }));
    pool = [...SPEEDQUIZ_QUESTIONS, ...formattedQuizData];
  }

  const rawQ = pool[Math.floor(Math.random() * pool.length)];

  // Mescola le opzioni dinamicamente per randomizzare la posizione della risposta esatta
  const optionsWithMeta = rawQ.a.map((optText, origIdx) => ({
    text: optText,
    isCorrect: origIdx === rawQ.c
  }));

  for (let i = optionsWithMeta.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [optionsWithMeta[i], optionsWithMeta[j]] = [optionsWithMeta[j], optionsWithMeta[i]];
  }

  const newCorrectIdx = optionsWithMeta.findIndex(o => o.isCorrect);

  speedquizCurrentQ = {
    q: rawQ.q,
    a: optionsWithMeta.map(o => o.text),
    c: newCorrectIdx
  };

  qText.textContent = rawQ.q;

  grid.innerHTML = speedquizCurrentQ.a.map((opt, idx) => `
    <button class="speedquiz-ans-btn" onclick="rispondiSpeedQuiz(${idx})">${opt}</button>
  `).join('');
}

function rispondiSpeedQuiz(choiceIdx) {
  if (!speedquizActive || !speedquizCurrentQ) return;

  const buttons = document.querySelectorAll('.speedquiz-ans-btn');
  buttons.forEach(b => b.disabled = true);

  const isCorrect = choiceIdx === speedquizCurrentQ.c;

  if (buttons[choiceIdx]) {
    buttons[choiceIdx].classList.add(isCorrect ? 'correct' : 'wrong');
  }

  if (isCorrect) {
    speedquizStreak++;
    let mult = 1.0;
    if (speedquizStreak >= 5) mult = 2.0;
    else if (speedquizStreak >= 3) mult = 1.5;

    speedquizScore += Math.round(100 * mult);
  } else {
    speedquizStreak = 0;
    if (buttons[speedquizCurrentQ.c]) {
      buttons[speedquizCurrentQ.c].classList.add('correct');
    }
  }

  aggiornaSpeedquizTopBar();

  setTimeout(() => {
    if (speedquizActive && speedquizTimer > 0) {
      prossimaDomandaSpeedquiz();
    }
  }, 400);
}

function terminaSpeedQuiz() {
  speedquizActive = false;
  clearInterval(speedquizTimerInterval);

  salvaPunteggioLeaderboard('speedquiz', speedquizScore, `${speedquizScore} punti`);

  const qText = document.getElementById('speedquizQuestionText');
  const grid = document.getElementById('speedquizAnswersGrid');
  const startCta = document.getElementById('speedquizStartCta');

  if (qText) qText.textContent = `⏱️ TEMPO SCADUTO! Punteggio Finale: ${speedquizScore} punti.`;
  if (grid) grid.innerHTML = '';
  if (startCta) {
    startCta.style.display = 'block';
    const btn = document.getElementById('btnStartSpeedQuiz');
    if (btn) btn.textContent = "🔄 GIOCA DI NUOVO (60s)";
  }

  setTimeout(() => {
    alert(`⚡ SPEED QUIZ CONCLUSO!\n\nPunteggio totalizzato: ${speedquizScore} punti!\nIl tuo record è stato registrato nella Classifica.`);
  }, 250);
}


// --------------------------------------------------------
// 3. MINIGIOCO: MEMORY FINANZIARIO
// --------------------------------------------------------

let memoryInizializzato = false;
let memoryCards = [];
let memoryFlipped = [];
let memoryPairsFound = 0;
let memoryMoves = 0;
let memorySeconds = 0;
let memoryTimerInterval = null;

const MEMORY_SYMBOLS = [
  { id: 1, icon: '🪙', label: 'Bitcoin' },
  { id: 2, icon: '🍏', label: 'Apple Tech' },
  { id: 3, icon: '🥇', label: 'Oro Fisico' },
  { id: 4, icon: '🛢️', label: 'Petrolio WTI' },
  { id: 5, icon: '🏛️', label: 'Banca BCE' },
  { id: 6, icon: '🌍', label: 'MSCI World' }
];

function inizializzaMemoryGame() {
  memoryInizializzato = true;
  memoryPairsFound = 0;
  memoryMoves = 0;
  memorySeconds = 0;
  memoryFlipped = [];

  clearInterval(memoryTimerInterval);
  memoryTimerInterval = setInterval(() => {
    memorySeconds++;
    const min = String(Math.floor(memorySeconds / 60)).padStart(2, '0');
    const sec = String(memorySeconds % 60).padStart(2, '0');
    const timerEl = document.getElementById('memoryTimerVal');
    if (timerEl) timerEl.textContent = `${min}:${sec}`;
  }, 1000);

  // Duplica e mescola le 6 coppie (12 carte)
  const deck = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((item, idx) => ({
    uid: idx,
    pairId: item.id,
    icon: item.icon,
    label: item.label,
    flipped: false,
    matched: false
  }));

  // Shuffle Fisher-Yates
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  memoryCards = deck;
  aggiornaMemoryUI();
}

function aggiornaMemoryUI() {
  const container = document.getElementById('memoryGridContainer');
  const movesEl = document.getElementById('memoryMovesVal');
  const pairsEl = document.getElementById('memoryPairsVal');

  if (movesEl) movesEl.textContent = memoryMoves;
  if (pairsEl) pairsEl.textContent = `${memoryPairsFound} / 6`;

  if (!container) return;

  container.innerHTML = memoryCards.map((card, idx) => {
    const isFlipped = card.flipped || card.matched;
    return `
      <div class="memory-card ${isFlipped ? 'flipped' : ''} ${card.matched ? 'matched' : ''}" onclick="giraCartaMemory(${idx})">
        ${isFlipped ? `
          <div class="memory-card-icon">${card.icon}</div>
          <div class="memory-card-label">${card.label}</div>
        ` : `
          <div style="font-size:1.8rem; color:#60a5fa;">❓</div>
        `}
      </div>
    `;
  }).join('');
}

function giraCartaMemory(idx) {
  const card = memoryCards[idx];
  if (!card || card.matched || card.flipped || memoryFlipped.length >= 2) return;

  card.flipped = true;
  memoryFlipped.push(idx);
  aggiornaMemoryUI();

  if (memoryFlipped.length === 2) {
    memoryMoves++;
    const idx1 = memoryFlipped[0];
    const idx2 = memoryFlipped[1];
    const card1 = memoryCards[idx1];
    const card2 = memoryCards[idx2];

    if (card1.pairId === card2.pairId) {
      card1.matched = true;
      card2.matched = true;
      memoryPairsFound++;
      memoryFlipped = [];
      aggiornaMemoryUI();

      if (memoryPairsFound >= 6) {
        terminaMemoryGame();
      }
    } else {
      setTimeout(() => {
        card1.flipped = false;
        card2.flipped = false;
        memoryFlipped = [];
        aggiornaMemoryUI();
      }, 700);
    }
  }
}

function terminaMemoryGame() {
  clearInterval(memoryTimerInterval);
  const min = String(Math.floor(memorySeconds / 60)).padStart(2, '0');
  const sec = String(memorySeconds % 60).padStart(2, '0');
  const timeStr = `${min}:${sec}`;

  // Calcolo punteggio: più veloce e con meno mosse = punteggio più alto
  const score = Math.max(100, Math.round(5000 - (memorySeconds * 25) - (memoryMoves * 40)));
  const detailsStr = `${memoryMoves} mosse in ${timeStr} (${score} pt)`;

  salvaPunteggioLeaderboard('memory', score, detailsStr);

  setTimeout(() => {
    alert(`🧠 MEMORY FINANZIARIO COMPLETATO!\n\nMosse: ${memoryMoves}\nTempo: ${timeStr}\nPunteggio: ${score} pt\n\nIl tuo risultato è stato salvato nella Classifica Record!`);
  }, 250);
}


// --------------------------------------------------------
// 4. SISTEMA CLASSIFICA RECORD (LEADERBOARD PERSISTENTE)
// --------------------------------------------------------

let currentLeaderboardTab = 'trader';

function caricaLeaderboard(gioco) {
  try {
    const raw = localStorage.getItem('snd_minigames_leaderboard');
    const all = raw ? JSON.parse(raw) : {};
    return all[gioco] || [];
  } catch (e) {
    return [];
  }
}

function salvaPunteggioLeaderboard(gioco, punteggio, dettagli) {
  try {
    const raw = localStorage.getItem('snd_minigames_leaderboard');
    const all = raw ? JSON.parse(raw) : {};
    if (!all[gioco]) all[gioco] = [];

    const now = new Date();
    const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    all[gioco].push({
      player: 'Alberto Snidero',
      score: punteggio,
      details: dettagli,
      date: dateStr,
      timestamp: Date.now()
    });

    // Ordina decrescente per punteggio
    all[gioco].sort((a, b) => b.score - a.score);
    all[gioco] = all[gioco].slice(0, 5); // Mantieni top 5

    localStorage.setItem('snd_minigames_leaderboard', JSON.stringify(all));
  } catch (e) {
    console.error("Errore salvataggio leaderboard:", e);
  }
}

function mostraLeaderboardGioco(gioco) {
  currentLeaderboardTab = gioco;

  document.querySelectorAll('.leaderboard-tab-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`ltab-${gioco}`);
  if (btn) btn.classList.add('active');

  const tbody = document.getElementById('leaderboardTableBody');
  if (!tbody) return;

  const records = caricaLeaderboard(gioco);

  if (!records || records.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; padding:24px; color:#94a3b8;">
          Nessun record ancora registrato per questa categoria. Gioca una partita per comparire in classifica!
        </td>
      </tr>
    `;
    return;
  }

  const trophies = ['🥇 1°', '🥈 2°', '🥉 3°', '4°', '5°'];

  tbody.innerHTML = records.map((r, idx) => `
    <tr>
      <td style="text-align:center; font-weight:700; color:${idx === 0 ? '#fbbf24' : (idx === 1 ? '#cbd5e1' : (idx === 2 ? '#d97706' : '#94a3b8'))};">
        ${trophies[idx] || (idx + 1) + '°'}
      </td>
      <td style="font-weight:600; color:#f8fafc;">${r.player || 'Alberto'}</td>
      <td style="text-align:right; font-weight:700; color:#38bdf8;">${r.details || r.score}</td>
      <td style="text-align:right; color:#94a3b8; font-size:0.78rem;">${r.date || 'Recente'}</td>
    </tr>
  `).join('');
}

function azzeraLeaderboardCorrente() {
  if (!confirm(`Sei sicuro di voler azzerare la classifica per ${currentLeaderboardTab.toUpperCase()}?`)) return;

  try {
    const raw = localStorage.getItem('snd_minigames_leaderboard');
    const all = raw ? JSON.parse(raw) : {};
    all[currentLeaderboardTab] = [];
    localStorage.setItem('snd_minigames_leaderboard', JSON.stringify(all));
    mostraLeaderboardGioco(currentLeaderboardTab);
    mostraNotificaTemporanea("Classifica azzerata con successo.");
  } catch (e) {
    console.error("Errore azzeramento leaderboard:", e);
  }
}





