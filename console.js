// ========================================================
// webApp CONSOLE - CLIENT JAVASCRIPT (LOGIC & API)
// ========================================================

// Controllo stato sessione
document.addEventListener('DOMContentLoaded', () => {
  controllaSessioneConsole();
  inizializzaConsole();
  
  // Enter key sul PIN
  const pinInput = document.getElementById('consolePinInput');
  if (pinInput) {
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sbloccaConsole();
    });
  }
});

function controllaSessioneConsole() {
  const isAuth = sessionStorage.getItem('snd_console_auth') === 'true';
  const lockscreen = document.getElementById('consoleLockscreen');
  const app = document.getElementById('consoleApp');
  
  if (isAuth) {
    if (lockscreen) lockscreen.style.display = 'none';
    if (app) app.style.display = 'flex';
    caricaStoricoNotifiche();
    verificaStatoServer();
  } else {
    if (lockscreen) lockscreen.style.display = 'flex';
    if (app) app.style.display = 'none';
    const pinInput = document.getElementById('consolePinInput');
    if (pinInput) {
      pinInput.value = '';
      pinInput.focus();
    }
  }
}

async function sbloccaConsole() {
  const pinInput = document.getElementById('consolePinInput');
  const errorEl = document.getElementById('consolePinError');
  const val = pinInput ? pinInput.value.trim() : '';

  if (!val) {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.textContent = "Inserisci il codice di sicurezza.";
    }
    return;
  }

  try {
    const res = await fetch('/api/console/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: val })
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      sessionStorage.setItem('snd_console_auth', 'true');
      if (data.token) sessionStorage.setItem('snd_console_token', data.token);
      if (errorEl) errorEl.style.display = 'none';
      if (pinInput) pinInput.value = '';
      controllaSessioneConsole();
      return;
    } else {
      if (errorEl) {
        errorEl.style.display = 'block';
        errorEl.textContent = data.error || "Codice di sicurezza non valido.";
      }
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
      return;
    }
  } catch (err) {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.textContent = "Errore di connessione al server di autenticazione.";
    }
  }
}

function bloccaConsole() {
  sessionStorage.removeItem('snd_console_auth');
  sessionStorage.removeItem('snd_console_token');
  controllaSessioneConsole();
}

function switchConsoleTab(tabId) {
  document.querySelectorAll('.cnav-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.console-tab-pane').forEach(p => p.classList.remove('active'));

  const btn = document.getElementById(`cnav-${tabId}`);
  const pane = document.getElementById(`ctab-${tabId}`);
  if (btn) btn.classList.add('active');
  if (pane) pane.classList.add('active');

  if (tabId === 'history') {
    caricaStoricoNotifiche();
  } else if (tabId === 'system') {
    aggiornaContatorePush();
  }
}


function inizializzaConsole() {
  aggiornaAnteprimaNotifica();
  aggiornaContatorePush();
  setInterval(verificaStatoServer, 30000); // Check server ogni 30s
  setInterval(aggiornaContatorePush, 30000); // Check iscritti push ogni 30s
}

// ========================================================
// ANTEPRIMA LIVE SMARTPHONE
// ========================================================
function aggiornaAnteprimaNotifica() {
  const titleInput = document.getElementById('notifTitle');
  const msgInput = document.getElementById('notifMessage');
  const typeSelect = document.getElementById('notifType');
  const targetSelect = document.getElementById('notifTarget');

  const title = titleInput && titleInput.value.trim() ? titleInput.value.trim() : 'Titolo Notifica';
  const msg = msgInput && msgInput.value.trim() ? msgInput.value.trim() : 'Il messaggio della notifica apparirà qui in tempo reale...';
  const type = typeSelect ? typeSelect.value : 'banner';
  const target = targetSelect ? targetSelect.value : 'all';

  const mockTitle = document.getElementById('mockupTitle');
  const mockBody = document.getElementById('mockupBody');
  const mockBadge = document.getElementById('mockupBadge');
  const mockBox = document.getElementById('mockupNotifBox');

  if (mockTitle) mockTitle.textContent = title;
  if (mockBody) mockBody.textContent = msg;

  const typeLabels = {
    'banner': '📢 Banner In-App',
    'push': '🔔 Notifica Push / Sistema',
    'urgent': '⚠️ Avviso Urgente',
    'info': 'ℹ️ Informativa Generale'
  };

  const targetLabels = {
    'all': '👥 Tutti i Dispositivi',
    'apk': '📱 Solo App APK',
    'webapp': '🌐 Solo Browser Web'
  };

  if (mockBadge) {
    mockBadge.textContent = `${typeLabels[type] || 'Avviso'} • ${targetLabels[target] || 'Tutti'}`;
  }

  if (mockBox) {
    mockBox.style.borderColor = type === 'urgent' ? '#f43f5e' : (type === 'push' ? '#10b981' : '#3b82f6');
  }
}

function applicaPreset(preset) {
  const titleInput = document.getElementById('notifTitle');
  const msgInput = document.getElementById('notifMessage');
  const typeSelect = document.getElementById('notifType');

  switch (preset) {
    case 'manutenzione':
      if (titleInput) titleInput.value = "🛠️ Aggiornamento Piattaforma Programmato";
      if (msgInput) msgInput.value = "Sono in corso miglioramenti ai sistemi e aggiornamenti delle funzionalità. La webApp tornerà pienamente operativa a breve.";
      if (typeSelect) typeSelect.value = "banner";
      break;
    case 'mercati':
      if (titleInput) titleInput.value = "📈 Notizie & Report Mercati Finanziari";
      if (msgInput) msgInput.value = "Nuovi dati disponibili su tassi Euribor, spread BTP/Bund e andamento dell'indice MSCI World nella sezione Hub Finanziario.";
      if (typeSelect) typeSelect.value = "push";
      break;
    case 'quiz':
      if (titleInput) titleInput.value = "🎓 Nuova Sessione Esame EFPA EIP";
      if (msgInput) msgInput.value = "È ora possibile effettuare nuove simulazioni d'esame e ripassare con le flashcard 3D.";
      if (typeSelect) typeSelect.value = "info";
      break;
    case 'generale':
      if (titleInput) titleInput.value = "✨ Comunicazione Ufficiale";
      if (msgInput) msgInput.value = "Nuovo aggiornamento disponibile per webApp e App Mobile. Ricarica per visualizzare le ultime novità.";
      if (typeSelect) typeSelect.value = "banner";
      break;
  }
  aggiornaAnteprimaNotifica();
}

// ========================================================
// INVIO & GESTIONE NOTIFICHE (REST API)
// ========================================================
async function inviaNuovaNotifica(e) {
  if (e) e.preventDefault();
  
  const titleInput = document.getElementById('notifTitle');
  const msgInput = document.getElementById('notifMessage');
  const typeSelect = document.getElementById('notifType');
  const targetSelect = document.getElementById('notifTarget');
  const submitBtn = document.getElementById('btnSendNotif');

  const title = titleInput ? titleInput.value.trim() : '';
  const message = msgInput ? msgInput.value.trim() : '';
  const type = typeSelect ? typeSelect.value : 'banner';
  const target = targetSelect ? targetSelect.value : 'all';

  if (!title || !message) {
    alert("Compila sia il titolo che il messaggio della notifica.");
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>⏳ Invio in corso...</span>';
  }

  try {
    const consoleToken = sessionStorage.getItem('snd_console_token') || '';
    const res = await fetch('/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Console-Token': consoleToken
      },
      body: JSON.stringify({ title, message, type, target })
    });

    const data = await res.json();
    if (data.success) {
      const pushRes = data.notification ? data.notification.push_result : null;
      let feedback = "✅ Notifica inviata con successo!";
      if (pushRes) {
        if (pushRes.total === 0) {
          feedback += "\n\n⚠️ Nota bene: Al momento ci sono 0 dispositivi registrati a Web Push. Apri la webApp (app.albertosnidero.it) sul tuo smartphone o PC e consenti le Notifiche per ricevere i messaggi di sistema anche ad app chiusa.";
        } else if (pushRes.sent > 0) {
          feedback += `\n\n🔔 Consegnata via Web Push a ${pushRes.sent} dispositivo/i su ${pushRes.total} registrati!`;
        } else if (pushRes.error) {
          feedback += `\n\n⚠️ Errore Web Push: ${pushRes.error}`;
        }
      }
      alert(feedback);
      if (titleInput) titleInput.value = '';
      if (msgInput) msgInput.value = '';
      aggiornaAnteprimaNotifica();
      aggiornaContatorePush();
      caricaStoricoNotifiche();
      switchConsoleTab('history');
    } else {
      alert("Errore invio notifica: " + (data.error || "Errore sconosciuto"));
    }
  } catch (err) {
    alert("Errore di connessione al server: " + err.message);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>🚀 Invia Notifica a Tutti i Dispositivi</span>';
    }
  }
}

function getDeletedNotifIds() {
  try {
    const raw = localStorage.getItem('snd_deleted_notifs');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function addDeletedNotifId(id) {
  if (!id) return;
  try {
    const list = getDeletedNotifIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem('snd_deleted_notifs', JSON.stringify(list));
    }
  } catch (e) {}
}

function clearAllDeletedNotifIds() {
  try {
    localStorage.removeItem('snd_deleted_notifs');
  } catch (e) {}
}

async function caricaStoricoNotifiche(showFeedback = false) {
  const container = document.getElementById('notifHistoryList');
  const badge = document.getElementById('notifCountBadge');
  if (!container) return;

  const deletedIds = getDeletedNotifIds();

  try {
    let notifications = [];
    try {
      const res = await fetch('/api/notifications?t=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        if (data && data.notifications) {
          notifications = data.notifications;
        }
      } else {
        throw new Error("HTTP " + res.status);
      }
    } catch (apiErr) {
      // Fallback statico per GitHub Pages / CDN
      try {
        const resStatic = await fetch('notifications.json?t=' + Date.now());
        if (resStatic.ok) {
          const dataStatic = await resStatic.json();
          notifications = dataStatic.notifications || [];
        }
      } catch (staticErr) {
        notifications = [];
      }
    }

    // Filtra notifiche cancellate localmente o non attive
    const activeList = (notifications || []).filter(n => n && !deletedIds.includes(n.id) && n.active !== false);

    if (badge) badge.textContent = activeList.length;

    if (activeList.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:32px 16px; color:#94a3b8;">
          <div style="font-size:2.5rem; margin-bottom:8px;">📭</div>
          <h4 style="color:#fff; margin-bottom:4px;">Nessuna notifica inviata</h4>
          <p style="font-size:0.85rem;">Utilizza la scheda 'Nuova Notifica' per inviare il tuo primo avviso.</p>
        </div>
      `;
      if (showFeedback) alert("Registro notifiche aggiornato. Nessuna notifica attiva.");
      return;
    }

    container.innerHTML = activeList.map(n => `
      <div class="notif-history-item" id="item-${n.id}">
        <div class="notif-item-left">
          <div class="notif-item-top">
            <span class="notif-badge-tag badge-${n.type || 'banner'}">${n.type || 'banner'}</span>
            <span style="font-size:0.75rem; color:#60a5fa;">Target: ${n.target === 'apk' ? 'Solo APK' : (n.target === 'webapp' ? 'Solo Web' : 'Tutti')}</span>
            <span class="notif-item-date">${n.date || ''}</span>
          </div>
          <div class="notif-item-title">${n.title}</div>
          <div class="notif-item-msg">${n.message}</div>
        </div>
        <button class="notif-delete-btn" onclick="eliminaNotifica('${n.id}')" title="Rimuovi notifica">
          🗑️ Elimina
        </button>
      </div>
    `).join('');

    if (showFeedback) alert("Registro notifiche aggiornato.");
  } catch (err) {
    if (badge) badge.textContent = '0';
    container.innerHTML = `
      <div style="text-align:center; padding:32px 16px; color:#94a3b8;">
        <div style="font-size:2.5rem; margin-bottom:8px;">📭</div>
        <h4 style="color:#fff; margin-bottom:4px;">Nessuna notifica attiva</h4>
      </div>
    `;
  }
}

async function eliminaNotifica(id) {
  if (!confirm("Sei sicuro di voler eliminare questa notifica? Non sarà più visibile sui dispositivi.")) return;

  // 1. Registra l'ID eliminato in localStorage per renderlo permanente anche su frontend statici
  addDeletedNotifId(id);

  // 2. Rimuovi visivamente dall'interfaccia
  const item = document.getElementById('item-' + id);
  if (item) item.remove();

  // 3. Notifica il server backend se attivo
  try {
    const consoleToken = sessionStorage.getItem('snd_console_token') || '';
    await fetch('/api/notifications/' + id, {
      method: 'DELETE',
      headers: { 'X-Console-Token': consoleToken }
    });
  } catch (err) {
    console.warn("Nota: server backend non raggiungibile per DELETE, salvato in locale:", err);
  }

  caricaStoricoNotifiche();
}

async function svuotaTuttoStoricoNotifiche() {
  if (!confirm("Sei sicuro di voler cancellare TUTTE le notifiche? Lo storico verrà completamente azzerato.")) return;

  try {
    const consoleToken = sessionStorage.getItem('snd_console_token') || '';
    await fetch('/api/notifications/clear', {
      method: 'POST',
      headers: { 'X-Console-Token': consoleToken }
    });
  } catch (e) {
    console.warn("Nota: backend non raggiungibile per clear, procedo con pulizia locale:", e);
  }

  // Registra tutte le notifiche attuali come eliminate in localStorage
  try {
    const res = await fetch('/api/notifications?t=' + Date.now()).catch(() => null);
    if (res && res.ok) {
      const data = await res.json();
      if (data && data.notifications) {
        data.notifications.forEach(n => addDeletedNotifId(n.id));
      }
    }
  } catch (e) {}

  // Aggiungi anche gli ID noti storici di test per sicurezza
  ['notif_test_1', 'notif_test_2', 'notif_test_3', 'notif_1', 'notif_2', 'notif_3'].forEach(addDeletedNotifId);

  caricaStoricoNotifiche();
  alert("✅ Storico notifiche svuotato con successo!");
}

async function verificaStatoServer() {
  const pill = document.getElementById('serverStatusPill');
  const text = document.getElementById('serverStatusText');
  if (!pill) return;

  try {
    const res = await fetch('/api/notifications?t=' + Date.now());
    if (res.ok) {
      pill.className = 'status-indicator-pill online';
      if (text) text.textContent = 'Server Connesso';
    } else {
      pill.className = 'status-indicator-pill offline';
      if (text) text.textContent = 'Server Non Raggiungibile';
    }
  } catch (e) {
    pill.className = 'status-indicator-pill offline';
    if (text) text.textContent = 'Offline';
  }
}

function testNotificaLocale() {
  if (!("Notification" in window)) {
    alert("Questo browser non supporta le notifiche di sistema.");
    return;
  }

  Notification.requestPermission().then(permission => {
    if (permission === "granted") {
      new Notification("webApp CONSOLE Test", {
        body: "Test notifica push eseguito con successo da console.albertosnidero.it!",
        icon: "console_logo.jpg"
      });
    } else {
      alert("Permesso notifiche negato o bloccato nel browser.");
    }
  });
}

// ========================================================
// INVIO PUSH 'NOTIZIA DEL GIORNO' & CONTATORE DISPOSITIVI
// ========================================================

async function inviaNotiziaDelGiornoPush() {
  if (!confirm("Vuoi inviare la 'Notizia del Giorno' di oggi a tutti i telefoni e dispositivi iscritti?")) return;

  const btn = document.getElementById('btnSendTopNewsPush');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>⏳ Invio Broadcast in corso...</span>';
  }

  try {
    const res = await fetch('/api/push/notizia-del-giorno', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await res.json();
    if (data.success) {
      const sent = data.result ? data.result.sent : 0;
      const total = data.result ? data.result.total : 0;
      alert(`📰 Notizia del Giorno inviata con successo!\n\nDispositivi raggiunti: ${sent}/${total}\nTitolo: "${data.message || ''}"`);
      caricaStoricoNotifiche();
    } else {
      alert("Errore invio notizia push: " + (data.error || "Errore sconosciuto"));
    }
  } catch (err) {
    alert("Errore di connessione: " + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = "<span>📰 Invia 'Notizia del Giorno' Push a Tutti i Telefoni</span>";
    }
  }
}

async function aggiornaContatorePush() {
  const el = document.getElementById('pushSubsCount');
  if (!el) return;

  try {
    const res = await fetch('/api/push/subscriptions/count?t=' + Date.now());
    const data = await res.json();
    if (data.success) {
      el.textContent = `${data.count} dispositivo/i registrato/i`;
    } else {
      el.textContent = "N/D";
    }
  } catch (e) {
    el.textContent = "Errore lettura";
  }
}

