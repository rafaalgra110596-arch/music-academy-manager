/* =====================================================
   CLAVE DE SOL — App Logic
   Guided Step-by-Step Registration Flow
   ===================================================== */

// ── Utility: get current time string ──────────────────
function getNow() {
  return new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}
function getTodayStr() {
  return new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

document.getElementById('welcomeTime').textContent = getNow();

// ── DOM references ─────────────────────────────────────
const messagesContainer = document.getElementById('messagesContainer');
const messageInput       = document.getElementById('messageInput');
const sendBtn            = document.getElementById('sendBtn');
const typingIndicator    = document.getElementById('typingIndicator');
const clearBtn           = document.getElementById('clearBtn');
const downloadBtn        = document.getElementById('downloadBtn');
const recordBadge        = document.getElementById('recordBadge');

// ══════════════════════════════════════════════════════
//  REGISTRO STORE
//  Persists across sessions via localStorage.
// ══════════════════════════════════════════════════════

const STORAGE_KEY = 'clave_sol_registros';

function loadRegistros() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

let registros = loadRegistros();

function saveRegistro(data) {
  registros.push({
    'Nombre Alumno':   data.nombre_alumno,
    'DNI':             data.dni,
    'Edad':            data.edad,
    'Disciplina':      data.disciplina,
    'Monto':           data.monto,
    'Metodo de Pago':  data.metodo_pago,
    'Fecha':           data.fecha || getTodayStr(),
  });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(registros)); } catch {}
  updateDownloadBtn();
}

function deleteRegistro(index) {
  registros.splice(index, 1);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(registros)); } catch {}
  updateDownloadBtn();
}

function updateDownloadBtn() {
  const count = registros.length;
  if (downloadBtn) {
    downloadBtn.disabled      = count === 0;
    recordBadge.style.display = count > 0 ? 'inline-flex' : 'none';
    if (count > 0) recordBadge.textContent = count;
  }
  const welcomeBadge = document.getElementById('excelBadge');
  if (welcomeBadge) {
    welcomeBadge.textContent   = count > 0 ? count : '';
    welcomeBadge.style.display = count > 0 ? 'inline-flex' : 'none';
  }
}

function downloadExcel() {
  if (!registros.length) return;
  const ws = XLSX.utils.json_to_sheet(registros);
  const colWidths = Object.keys(registros[0]).map(key => ({
    wch: Math.max(key.length, ...registros.map(r => String(r[key] ?? '').length)) + 2
  }));
  ws['!cols'] = colWidths;
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pagos');
  const fecha = new Date().toLocaleDateString('es-AR').replace(/\//g, '-');
  XLSX.writeFile(wb, 'Clave_de_Sol_Pagos_' + fecha + '.xlsx');
}

// ── DELETE FLOW builders ─────────────────────────────────────

function buildDeleteList() {
  const cards = registros.map((r, i) => `
    <button type="button" class="delete-student-card" data-action="delete-select" data-index="${i}">
      <div class="delete-card-name">${r['Nombre Alumno']}</div>
      <div class="delete-card-meta">
        <span>&#128218; ${r['Disciplina']}</span>
        <span>&#128197; ${r['Fecha']}</span>
        <span>&#128181; $${Number(r['Monto']).toLocaleString('es-AR')}</span>
      </div>
    </button>
  `).join('');

  return `
    <p style="margin-bottom:10px;">Selecciona el registro que queres eliminar:</p>
    <div class="delete-list">${cards}</div>
    <button type="button" class="cancel-delete-btn" data-action="delete-cancel">
      Cancelar
    </button>
  `;
}

function buildDeleteConfirm(index) {
  const r = registros[index];
  if (!r) return '<p>Registro no encontrado.</p>';
  return `
    <p style="margin-bottom:10px;">&#9888;&#65039; Estas a punto de eliminar este registro:</p>
    <div class="delete-confirm-card">
      <div class="dc-row"><span class="dc-label">Alumno</span><span class="dc-value">${r['Nombre Alumno']}</span></div>
      <div class="dc-row"><span class="dc-label">DNI</span><span class="dc-value">${r['DNI']}</span></div>
      <div class="dc-row"><span class="dc-label">Disciplina</span><span class="dc-value">${r['Disciplina']}</span></div>
      <div class="dc-row"><span class="dc-label">Monto</span><span class="dc-value">$${Number(r['Monto']).toLocaleString('es-AR')}</span></div>
      <div class="dc-row"><span class="dc-label">Fecha</span><span class="dc-value">${r['Fecha']}</span></div>
    </div>
    <div class="delete-confirm-btns">
      <button type="button" class="del-yes-btn" data-action="delete-yes" data-index="${index}">
        &#128465; Si, eliminar
      </button>
      <button type="button" class="del-no-btn" data-action="delete-no">
        Cancelar
      </button>
    </div>
  `;
}

// Init badge on load
// \u2500\u2500 Shared action row (Nuevo Registro + Descargar Excel + Borrar) \u2500\u2500\u2500\u2500\u2500\u2500\u2500
function buildActionRow() {
  return `
    <div class="welcome-btn-row">
      <button type="button" class="new-registro-btn" data-action="new-registro">
        <span class="new-registro-icon">&#127925;</span> Nuevo Registro
      </button>
      <button type="button" class="download-excel-btn" data-action="download-excel">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Descargar Excel
      </button>
      <button type="button" class="delete-registro-btn" data-action="delete-registro">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        Borrar Registro
      </button>
    </div>
  `;
}


updateDownloadBtn();

// ══════════════════════════════════════════════════════
//  STATE MACHINE
//  idle        → waiting for any message to start
//  collecting  → asking fields one by one
//  confirming  → summary shown, waiting for yes/correction
// ══════════════════════════════════════════════════════

const STATES = { IDLE: 'idle', COLLECTING: 'collecting', CONFIRMING: 'confirming' };
let appState          = STATES.IDLE;
let isCorrectingField = false; // true while correcting a single field

// ── Session data ───────────────────────────────────────
function createSession() {
  return { nombre_alumno: null, dni: null, edad: null, disciplina: null, monto: null, metodo_pago: null, fecha: null };
}
let session = createSession();

// ── Field order & metadata ─────────────────────────────
const FIELD_ORDER = ['nombre_alumno', 'dni', 'edad', 'disciplina', 'monto', 'metodo_pago'];
let currentFieldIndex = 0; // which field we're currently asking for

const FIELD_META = {
  nombre_alumno: {
    label:       'Nombre del alumno',
    icon:        '📋',
    question:    '¿Cuál es el <strong>nombre completo</strong> del alumno?',
    example:     'Ej: <em>Valentina López</em>',
    reask:       'No pude detectar el nombre 😅. ¿Me lo escribís así? → <em>María García</em>',
  },
  dni: {
    label:       'DNI',
    icon:        '🪪',
    question:    '¿Cuál es el <strong>DNI</strong> del alumno?',
    example:     'Ej: <em>38123456</em> (7 u 8 dígitos)',
    reask:       'No encontré un DNI válido. Necesito 7 u 8 dígitos, ej: <em>38123456</em>',
  },
  edad: {
    label:       'Edad',
    icon:        '🎂',
    question:    '¿Qué <strong>edad</strong> tiene el alumno?',
    example:     'Ej: <em>14</em> o <em>14 años</em>',
    reask:       'No pude detectar la edad. Escribila así: <em>14</em> o <em>14 años</em>',
  },
  disciplina: {
    label:       'Disciplina',
    icon:        '🎼',
    question:    '¿Qué <strong>disciplina</strong> estudia?',
    example:     'Ej: <em>Guitarra, Piano, Canto, Batería, Artes Visuales…</em>',
    reask:       'No reconocí la disciplina. ¿Podés repetirla? Ej: <em>Guitarra</em>',
  },
  monto: {
    label:       'Monto',
    icon:        '💰',
    question:    '¿Cuál fue el <strong>monto</strong> abonado?',
    example:     'Ej: <em>$8500</em> o <em>8500</em>',
    reask:       'No pude detectar el monto. Escribilo así: <em>$8500</em>',
  },
  metodo_pago: {
    label:       'Método de pago',
    icon:        '💳',
    question:    '¿Cómo fue el pago?',
    example:     '<em>Efectivo</em> o <em>Transferencia</em>',
    reask:       'Solo puedo registrar <em>Efectivo</em> o <em>Transferencia</em>. ¿Cuál fue?',
  },
};

// Keywords to detect which field the user wants to correct during confirmation
const FIELD_KEYWORDS = {
  nombre_alumno: ['nombre', 'alumno', 'alumna'],
  dni:           ['dni', 'documento', 'cedula', 'cédula'],
  edad:          ['edad', 'años', 'ano'],
  disciplina:    ['disciplina', 'clase', 'instrumento', 'materia'],
  monto:         ['monto', 'precio', 'cuota', 'importe', 'plata'],
  metodo_pago:   ['metodo', 'método', 'pago', 'efectivo', 'transferencia'],
};

// ── Known disciplines ──────────────────────────────────
const KNOWN_DISCIPLINES = [
  'guitarra', 'piano', 'canto', 'batería', 'bateria',
  'artes visuales', 'violín', 'violin', 'flauta', 'trompeta',
  'saxofón', 'saxofon', 'bajo', 'ukulele', 'clarinete', 'percusión', 'percusion',
];

// ── Payment methods ─────────────────────────────────────
const PAYMENT_METHODS = {
  efectivo:      'Efectivo',
  transferencia: 'Transferencia',
  transf:        'Transferencia',
  transfer:      'Transferencia',
  'en mano':     'Efectivo',
  cash:          'Efectivo',
  deposito:      'Transferencia',
  depósito:      'Transferencia',
};

// ── Field display formatters ───────────────────────────
const FIELD_DISPLAY = {
  nombre_alumno: v => v,
  dni:           v => v.toLocaleString('es-AR'),
  edad:          v => `${v} años`,
  disciplina:    v => v,
  monto:         v => `$${Number(v).toLocaleString('es-AR')}`,
  metodo_pago:   v => v,
};

// ══════════════════════════════════════════════════════
//  TARGETED EXTRACTORS
//  One extractor per field — more precise than full-text parsing
// ══════════════════════════════════════════════════════

const EXTRACTORS = {

  nombre_alumno(text) {
    // Explicit label first
    let m = text.match(/(?:alumno|alumna|estudiante|nombre)\s*[:\-]?\s*([A-ZÁÉÍÓÚÜÑ][a-záéíóúüñ]+(?:\s+[A-ZÁÉÍÓÚÜÑa-záéíóúüñ]+){0,4})/i);
    if (m) return m[1].trim();
    // Capitalised sequence (2+ words)
    m = text.match(/\b([A-ZÁÉÍÓÚÜÑ][a-záéíóúüñ]{1,}\s+[A-ZÁÉÍÓÚÜÑ][a-záéíóúüñ]{1,}(?:\s+[A-ZÁÉÍÓÚÜÑ][a-záéíóúüñ]{1,})?)\b/);
    if (m) {
      const exclusions = ['Guitarra','Piano','Canto','Batería','Violín','Saxofón','Flauta','Transferencia','Efectivo'];
      const c = m[1];
      if (!exclusions.some(ex => c.toLowerCase().includes(ex.toLowerCase()))) return c.trim();
    }
    // Fallback: if single line of text with no special chars, treat as a name
    const cleaned = text.trim().replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]/g, '').trim();
    if (cleaned.length > 2 && cleaned.split(' ').length >= 1) return cleaned;
    return null;
  },

  dni(text) {
    const raw = text.toLowerCase();
    let m = raw.match(/d\.?n\.?i\.?\s*[:\-#]?\s*(\d{7,8})/i) || raw.match(/documento\s*[:\-]?\s*(\d{7,8})/i);
    if (m) return parseInt(m[1], 10);
    // Bare number of 7-8 digits
    const nums = [...raw.matchAll(/\b(\d{7,8})\b/g)];
    if (nums.length >= 1) return parseInt(nums[0][1], 10);
    return null;
  },

  edad(text) {
    const raw = text.toLowerCase();
    let m = raw.match(/edad\s*[:\-]?\s*(\d{1,3})/i)
         || raw.match(/(\d{1,3})\s+a[ñn]os?/i)
         || raw.match(/tiene\s+(\d{1,3})/i)
         || raw.match(/\b(\d{1,3})\b/);
    if (m) {
      const age = parseInt(m[1], 10);
      if (age >= 3 && age <= 100) return age;
    }
    return null;
  },

  disciplina(text) {
    const raw = text.toLowerCase().trim();
    for (const disc of KNOWN_DISCIPLINES) {
      if (raw.includes(disc)) {
        return disc.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
          .replace('Bateria', 'Batería').replace('Violin', 'Violín').replace('Saxofon', 'Saxofón').replace('Percusion', 'Percusión');
      }
    }
    // Accept anything typed as a discipline (free text)
    const clean = text.trim().replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]/g, '').trim();
    if (clean.length > 2) {
      return clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    return null;
  },

  monto(text) {
    const raw = text.toLowerCase();
    let m = raw.match(/(?:\$|pesos?|monto|cuota|importe)\s*[:\-]?\s*\$?\s*([\d.,]+)/i)
         || raw.match(/\$\s*([\d.,]+)/)
         || raw.match(/([\d.,]+)\s*(?:pesos?|ars)/i)
         || raw.match(/\b([\d.,]+)\b/);
    if (m) {
      const clean = m[1].replace(/\./g, '').replace(',', '.');
      const val = parseFloat(clean);
      if (!isNaN(val) && val > 0) return val;
    }
    return null;
  },

  metodo_pago(text) {
    const raw = text.toLowerCase();
    for (const [key, label] of Object.entries(PAYMENT_METHODS)) {
      if (raw.includes(key)) return label;
    }
    return null;
  },
};

// ══════════════════════════════════════════════════════
//  UI HELPERS
// ══════════════════════════════════════════════════════

// Lock / unlock the chat input
function setInputLocked(locked) {
  messageInput.disabled = locked;
  sendBtn.disabled      = locked;
  messageInput.placeholder = locked
    ? 'Presiona "Nuevo Registro" para empezar...'
    : 'Escribe tu respuesta aqui...';
  if (locked) messageInput.value = '';
}

function appendMessage({ role, html, text, type = 'bot' }) {
  const isBot = role === 'bot';
  const msgEl = document.createElement('div');
  msgEl.classList.add('message', isBot ? 'bot-message' : 'user-message');

  const avatarEl = document.createElement('div');
  avatarEl.classList.add('message-avatar');
  if (!isBot) avatarEl.classList.add('user-avatar');
  avatarEl.textContent = isBot ? '🤖' : '👨‍🏫';

  const contentEl = document.createElement('div');
  contentEl.classList.add('message-content');

  const bubbleEl = document.createElement('div');
  bubbleEl.classList.add('message-bubble');

  if (!isBot) {
    bubbleEl.classList.add('user-bubble');
    bubbleEl.textContent = text;
  } else {
    const typeClass = {
      success: 'success-bubble',
      error:   'error-bubble',
      warning: 'warning-bubble',
      bot:     'bot-bubble',
    }[type] || 'bot-bubble';
    bubbleEl.classList.add(typeClass);
    bubbleEl.innerHTML = html;
  }

  const timeEl = document.createElement('span');
  timeEl.classList.add('message-time');
  timeEl.textContent = getNow();

  contentEl.appendChild(bubbleEl);
  contentEl.appendChild(timeEl);
  msgEl.appendChild(avatarEl);
  msgEl.appendChild(contentEl);
  messagesContainer.appendChild(msgEl);
  messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior: 'smooth' });
}

function showTyping() {
  typingIndicator.classList.add('visible');
  messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior: 'smooth' });
}
function hideTyping() {
  typingIndicator.classList.remove('visible');
}

async function botReply(html, type = 'bot', delay = null) {
  showTyping();
  const ms = delay ?? (650 + Math.random() * 450);
  await new Promise(r => setTimeout(r, ms));
  hideTyping();
  appendMessage({ role: 'bot', html, type });
}

// ══════════════════════════════════════════════════════
//  FIELD QUESTION BUILDER
// ══════════════════════════════════════════════════════

function buildFieldQuestion(fieldKey, isReask = false) {
  const meta  = FIELD_META[fieldKey];
  const index = FIELD_ORDER.indexOf(fieldKey);
  const total = FIELD_ORDER.length;
  const bar   = buildStepBar(index);

  const body = isReask
    ? `<p>⚠️ ${meta.reask}</p>`
    : `<p>${meta.question}</p><p class="field-example">${meta.example}</p>`;

  return `
    ${bar}
    <div class="field-question">
      <span class="field-q-icon">${meta.icon}</span>
      <div>${body}</div>
    </div>
    <p class="step-counter">Paso ${index + 1} de ${total}</p>
  `;
}

function buildStepBar(activeIndex) {
  const dots = FIELD_ORDER.map((f, i) => {
    let cls = 'step-dot';
    if (i < activeIndex)  cls += ' done';
    if (i === activeIndex) cls += ' active';
    return `<span class="${cls}" title="${FIELD_META[f].label}"></span>`;
  }).join('');
  return `<div class="step-bar">${dots}</div>`;
}

// ══════════════════════════════════════════════════════
//  CONFIRMATION SUMMARY BUILDER
// ══════════════════════════════════════════════════════

function buildSummaryCard() {
  const rows = FIELD_ORDER.map(f => {
    const meta  = FIELD_META[f];
    const val   = session[f];
    const disp  = FIELD_DISPLAY[f] ? FIELD_DISPLAY[f](val) : val;
    return `
      <div class="summary-row">
        <span class="summary-icon">${meta.icon}</span>
        <span class="summary-label">${meta.label}</span>
        <span class="summary-value">${disp}</span>
      </div>`;
  }).join('');

  return `
    <div class="summary-header">
      <span class="summary-title">📋 Resumen del registro</span>
    </div>
    <div class="summary-card">
      ${rows}
    </div>
    <p style="margin-top:12px; font-size:0.88rem; color:var(--text-secondary);">
      ¿Los datos son correctos? 🙏
    </p>
    <div class="confirm-buttons">
      <button type="button" class="confirm-btn yes-btn" data-action="confirm-yes">✅ Sí, confirmar</button>
      <button type="button" class="confirm-btn no-btn"  data-action="confirm-no">✏️ Corregir algo</button>
    </div>
  `;
}

function buildSuccessResponse() {
  const payload = {
    nombre_alumno: session.nombre_alumno,
    dni:           session.dni,
    edad:          session.edad,
    disciplina:    session.disciplina,
    monto:         session.monto,
    metodo_pago:   session.metodo_pago,
    fecha:         session.fecha || getTodayStr(),
  };

  const jsonLines = Object.entries(payload).map(([k, v]) => {
    const valHtml = typeof v === 'string'
      ? `<span class="json-string">"${v}"</span>`
      : `<span class="json-number">${v}</span>`;
    return `  <span class="json-key">"${k}"</span><span class="json-punct">: </span>${valHtml}`;
  }).join('<span class="json-punct">,</span>\n');

  return `
    <div class="success-header">
      <span class="success-badge">✅ ¡Registro completado!</span>
    </div>
    <p style="color:var(--text-secondary); font-size:0.88rem; margin-bottom:10px;">
      🎉 ¡Perfecto, profe! El pago fue registrado exitosamente.
    </p>
    <div class="json-block">
<span class="json-punct">{</span>
${jsonLines}
<span class="json-punct">}</span>
    </div>
    <p style="color:var(--text-muted); font-size:0.8rem; margin-top:10px;">
      Podés iniciar un nuevo registro cuando quieras. ¡Gracias! 🎵
    </p>
  `;
}

function buildCorrectionMenu() {
  const btns = FIELD_ORDER.map(f => {
    const meta = FIELD_META[f];
    const val  = session[f];
    const disp = FIELD_DISPLAY[f] ? FIELD_DISPLAY[f](val) : val;
    return `<button type="button" class="correction-btn" data-action="correct-field" data-field="${f}">${meta.icon} ${meta.label} <span class="correction-current">${disp}</span></button>`;
  }).join('');

  return `
    <p>¿Qué dato querés corregir?</p>
    <div class="correction-menu">${btns}</div>
  `;
}

// ══════════════════════════════════════════════════════
//  STATE HANDLERS
// ══════════════════════════════════════════════════════

async function handleIdle() {
  // Unlock the chat input for the conversation
  setInputLocked(false);

  appState          = STATES.COLLECTING;
  currentFieldIndex = 0;
  session           = createSession();
  session.fecha     = getTodayStr();

  await botReply(
    `¡Buenas, profe! 😊 Vamos a registrar un pago paso a paso.<br>
     <span style="font-size:0.85rem; color:var(--text-muted)">Te voy a ir pidiendo los datos de a uno. ¡Empezamos!</span>`,
    'bot', 500
  );
  await botReply(buildFieldQuestion(FIELD_ORDER[0]), 'bot', 400);
}

async function handleCollecting(text) {
  const fieldKey  = FIELD_ORDER[currentFieldIndex];
  const extractor = EXTRACTORS[fieldKey];
  const extracted = extractor(text);

  if (extracted === null || extracted === undefined) {
    // Could not parse — re-ask the same field
    await botReply(buildFieldQuestion(fieldKey, true), 'error', 700);
    return;
  }

  // Save the value
  session[fieldKey] = extracted;

  const meta = FIELD_META[fieldKey];
  const disp = FIELD_DISPLAY[fieldKey] ? FIELD_DISPLAY[fieldKey](extracted) : extracted;

  // ── Correction mode: one field fixed → back to summary ──
  if (isCorrectingField) {
    isCorrectingField = false;
    appState          = STATES.CONFIRMING;
    await botReply(
      `<p>✅ <strong>${meta.label}</strong> actualizado a <em>${disp}</em>.</p>`,
      'bot', 500
    );
    await botReply(buildSummaryCard(), 'bot', 600);
    return;
  }

  // ── Normal flow: advance to next field ──────────────────
  currentFieldIndex++;

  if (currentFieldIndex < FIELD_ORDER.length) {
    const nextField = FIELD_ORDER[currentFieldIndex];
    await botReply(
      `<p>✅ <strong>${meta.label}</strong>: <em>${disp}</em></p>`,
      'bot', 550
    );
    await botReply(buildFieldQuestion(nextField), 'bot', 400);
  } else {
    // All fields collected — show summary
    await botReply(
      `<p>✅ <strong>${meta.label}</strong>: <em>${disp}</em></p>`,
      'bot', 550
    );
    appState = STATES.CONFIRMING;
    await botReply(buildSummaryCard(), 'bot', 700);
  }
}

async function handleConfirming(text) {
  const raw = text.toLowerCase().trim();
  const isYes = /^s[íi]$|^si$|^sí$|^yes|^ok|^dale|^confirm|^correcto|^todo\s*bien|^bien/.test(raw);

  if (isYes) {
    await doConfirm();
    return;
  }

  // Detect which field to correct by keyword
  for (const [field, keywords] of Object.entries(FIELD_KEYWORDS)) {
    if (keywords.some(kw => raw.includes(kw))) {
      await startCorrection(field);
      return;
    }
  }

  // No clear intent — show correction menu
  await botReply(buildCorrectionMenu(), 'bot', 600);
}

async function doConfirm() {
  appState          = STATES.IDLE;
  isCorrectingField = false;
  // Save to store BEFORE resetting session
  saveRegistro({ ...session });
  await botReply(buildSuccessResponse(), 'success', 700);
  session = createSession();
  // Show a new-registro button inline so user doesn't need to scroll up
  await botReply(`
    <p style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:12px;">
      Cuando quieras, inicia el proximo registro, descarga o gestiona los registros:
    </p>
    <div class="welcome-btn-row">
      <button type="button" class="new-registro-btn" data-action="new-registro">
        <span class="new-registro-icon">&#127925;</span> Nuevo Registro
      </button>
      <button type="button" class="download-excel-btn" data-action="download-excel">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Descargar Excel
      </button>
      <button type="button" class="delete-registro-btn" data-action="delete-registro">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        Borrar Registro
      </button>
    </div>
  `, 'bot', 500);
  setInputLocked(true);
}

async function startCorrection(fieldKey) {
  // Enter correction mode — only this one field will be re-asked
  appState          = STATES.COLLECTING;
  isCorrectingField = true;
  currentFieldIndex = FIELD_ORDER.indexOf(fieldKey);

  const meta = FIELD_META[fieldKey];
  const val  = session[fieldKey];
  const disp = FIELD_DISPLAY[fieldKey] ? FIELD_DISPLAY[fieldKey](val) : val;

  await botReply(
    `<p>Claro, vamos a corregir <strong>${meta.label}</strong>.<br>
     Valor actual: <span class="correction-current-inline">${disp}</span></p>
     ${buildFieldQuestion(fieldKey)}`,
    'bot', 500
  );
}

// ── Single delegated listener for ALL dynamic buttons ──
// Handles: confirm-yes, confirm-no, correct-field
// Attached once at init — works for any button added later.

function disableButtonGroup(btn) {
  // Disable all sibling action buttons within the same bubble
  const bubble = btn.closest('.message-bubble');
  if (bubble) bubble.querySelectorAll('button[data-action]').forEach(b => {
    b.disabled = true;
    b.style.opacity = '0.5';
    b.style.cursor  = 'not-allowed';
  });
}

messagesContainer.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn || btn.disabled) return;

  const action = btn.dataset.action;

  // ── Nuevo Registro ───────────────────────────────
  if (action === 'new-registro') {
    btn.disabled      = true;
    btn.style.opacity = '0.5';
    await handleIdle();
  }

  // ── Confirm YES ──────────────────────────────────────
  else if (action === 'confirm-yes') {
    disableButtonGroup(btn);
    appendMessage({ role: 'user', text: 'Sí, confirmar ✅' });
    await doConfirm();
  }

  // ── Confirm NO (show correction menu) ───────────────
  else if (action === 'confirm-no') {
    disableButtonGroup(btn);
    appendMessage({ role: 'user', text: 'Quiero corregir algo ✏️' });
    await botReply(buildCorrectionMenu(), 'bot', 500);
  }

  // ── Correct a specific field ─────────────────────────
  else if (action === 'correct-field') {
    const field = btn.dataset.field;
    const meta  = FIELD_META[field];
    disableButtonGroup(btn);
    appendMessage({ role: 'user', text: `Corregir ${meta.label}` });
    await startCorrection(field);
  }

  // ── Download Excel ────────────────────────────────
  else if (action === 'download-excel') {
    if (!registros.length) {
      await botReply('<p>Todavia no hay registros guardados. Completa al menos un pago primero.</p>', 'bot', 400);
    } else {
      downloadExcel();
    }
  }

  // ── Delete: show student list ────────────────────────
  else if (action === 'delete-registro') {
    if (!registros.length) {
      await botReply('<p>No hay registros guardados para eliminar.</p>', 'bot', 400);
    } else {
      disableButtonGroup(btn);
      await botReply(buildDeleteList(), 'warning', 500);
    }
  }

  // ── Delete: user selected a student ─────────────────
  else if (action === 'delete-select') {
    const idx = parseInt(btn.dataset.index, 10);
    disableButtonGroup(btn);
    appendMessage({ role: 'user', text: registros[idx]['Nombre Alumno'] });
    await botReply(buildDeleteConfirm(idx), 'warning', 500);
  }

  // ── Delete: confirmed ─────────────────────────────
  else if (action === 'delete-yes') {
    const idx  = parseInt(btn.dataset.index, 10);
    const name = registros[idx]['Nombre Alumno'];
    disableButtonGroup(btn);
    appendMessage({ role: 'user', text: 'Si, eliminar' });
    deleteRegistro(idx);
    await botReply(`
      <p>&#10004;&#65039; El registro de <strong>${name}</strong> fue eliminado correctamente.</p>
      <p style="font-size:0.82rem; color:var(--text-muted); margin-top:6px;">
        Quedan <strong>${registros.length}</strong> registro${registros.length !== 1 ? 's' : ''} guardado${registros.length !== 1 ? 's' : ''}.
      </p>
    `, 'bot', 500);
    await botReply(buildActionRow(), 'bot', 400);
  }

  // ── Delete: cancelled ────────────────────────────
  else if (action === 'delete-cancel' || action === 'delete-no') {
    disableButtonGroup(btn);
    appendMessage({ role: 'user', text: 'Cancelar' });
    await botReply('<p>&#128077; Cancelado. No se elimino ningun registro.</p>', 'bot', 400);
    await botReply(buildActionRow(), 'bot', 300);
  }
});

// ══════════════════════════════════════════════════════
//  MAIN FLOW
// ══════════════════════════════════════════════════════

async function handleSend() {
  const text = messageInput.value.trim();
  if (!text) return;

  appendMessage({ role: 'user', text });
  messageInput.value = '';
  messageInput.style.height = 'auto';
  sendBtn.disabled = true;

  if      (appState === STATES.IDLE)       await handleIdle(text);
  else if (appState === STATES.COLLECTING) await handleCollecting(text);
  else if (appState === STATES.CONFIRMING) await handleConfirming(text);

  sendBtn.disabled = false;
  messageInput.focus();
}

// ── Event listeners ────────────────────────────────────

sendBtn.addEventListener('click', handleSend);

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
  // Only enable send when there's text AND input isn’t locked
  sendBtn.disabled = messageInput.value.trim().length === 0;
});

// Start with input locked — user must press Nuevo Registro
setInputLocked(true);

clearBtn.addEventListener('click', () => {
  const allMessages = messagesContainer.querySelectorAll('.message:not(#welcomeMsg)');
  allMessages.forEach(m => m.remove());
  document.getElementById('welcomeTime').textContent = getNow();
  session           = createSession();
  appState          = STATES.IDLE;
  currentFieldIndex = 0;
  isCorrectingField = false;
  // Re-enable the Nuevo Registro button in the welcome message
  const welcomeBtn = document.querySelector('#welcomeMsg button[data-action="new-registro"]');
  if (welcomeBtn) { welcomeBtn.disabled = false; welcomeBtn.style.opacity = ''; }
  setInputLocked(true);
});

downloadBtn.addEventListener('click', downloadExcel);

