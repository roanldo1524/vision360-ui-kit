// Agente «Mensajero del grupo» (Ronald 26-11): el robot entra a WhatsApp con un número APARTE (no el de ventas)
// y publica en el grupo del equipo los comprobantes de anticipo (foto + datos). Conexión tipo WhatsApp Web (QR una sola vez).
// Uso:  node wa_grupo.js            → queda corriendo: conecta, guarda el QR en QR_PNG si hace falta escanear,
//                                      lista los grupos en /tmp/wa/grupos.json y envía todo lo que caiga en /tmp/wa/salida/*.json
//       Mensaje a enviar (archivo JSON en /tmp/wa/salida): {"grupo": "nombre o parte del nombre del grupo", "texto": "...", "imagen": "/ruta/foto.jpg"}
// Nunca escribe a clientes: solo al grupo configurado. Solo envía; no responde mensajes.
const fs = require('fs'), path = require('path');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } = require('@whiskeysockets/baileys');
const QRCode = require('qrcode'); const pino = require('pino');
const { HttpsProxyAgent } = require('https-proxy-agent');
const BASE = '/tmp/wa', SAL = path.join(BASE, 'salida'), ENV = path.join(BASE, 'enviados');
const QR_PNG = process.env.QR_PNG || path.join(BASE, 'qr.png');
for (const d of [SAL, ENV]) fs.mkdirSync(d, { recursive: true });
const log = (...a) => console.log(new Date().toISOString().slice(0, 19), ...a);
let sock = null, grupos = {};

var iniciar = async function() {
  const { state, saveCreds } = await useMultiFileAuthState(path.join(BASE, 'auth'));
  // 6-12: el archivo de versión de Baileys en GitHub dio 404 → se conectaba con versión vieja y WhatsApp respondía 405.
  // Ahora se pide la versión real de WhatsApp Web primero; si falla, la de Baileys.
  const _b = require('@whiskeysockets/baileys');
  let version; try { const r = await _b.fetchLatestWaWebVersion({}); if (r && r.isLatest) version = r.version; } catch (e) {}
  if (!version) { const r = await fetchLatestBaileysVersion().catch(() => ({})); if (r.isLatest) version = r.version; }
  const agent = process.env.HTTPS_PROXY ? new HttpsProxyAgent(process.env.HTTPS_PROXY) : undefined;
  sock = makeWASocket({ auth: state, version, agent, fetchAgent: agent, logger: pino({ level: 'silent' }), browser: Browsers.ubuntu('Chrome'), markOnlineOnConnect: false, syncFullHistory: false, keepAliveIntervalMs: 10000, connectTimeoutMs: 60000 });
  sock.ev.on('creds.update', saveCreds);
  // Ronald 26-11: «el QR no lo coge» → vincular con CÓDIGO de 8 letras (WhatsApp → Dispositivos vinculados → Vincular con número de teléfono).
  // Uso: WA_NUMERO=57XXXXXXXXXX node wa_grupo.js → escribe el código en /tmp/wa/codigo.txt
  if (process.env.WA_NUMERO && !state.creds.registered) setTimeout(async () => { try { const code = await sock.requestPairingCode(process.env.WA_NUMERO.replace(/\D/g, '')); fs.writeFileSync(path.join(BASE, 'codigo.txt'), code); log('CODIGO', code); } catch (e) { log('CODIGO_ERROR', e.message); } }, 4000);
  sock.ev.on('connection.update', async (u) => {
    if (u.qr) { await QRCode.toFile(QR_PNG, u.qr, { width: 420, margin: 2 }); log('QR_LISTO', QR_PNG); }
    if (u.connection === 'open') {
      log('CONECTADO', sock.user && sock.user.id);
      try { grupos = await sock.groupFetchAllParticipating(); fs.writeFileSync(path.join(BASE, 'grupos.json'), JSON.stringify(Object.values(grupos).map(g => ({ id: g.id, nombre: g.subject, miembros: (g.participants || []).length })), null, 1)); log('GRUPOS', Object.keys(grupos).length); } catch (e) { log('GRUPOS_ERROR', e.message); }
      try { fs.unlinkSync(QR_PNG); } catch (e) {}
    }
    if (u.connection === 'close') {
      const code = u.lastDisconnect && u.lastDisconnect.error && u.lastDisconnect.error.output && u.lastDisconnect.error.output.statusCode;
      if (code === DisconnectReason.loggedOut) { log('SESION_CERRADA (hay que volver a escanear el QR)'); try { fs.renameSync(path.join(BASE, 'auth'), path.join(BASE, 'auth_vieja_' + Date.now())); } catch (e) {} }
      else log('DESCONECTADO', code, '→ reconecto');
      setTimeout(iniciar, 5000);
    }
  });
}

function buscaGrupo(q) {
  if (/@(g\.us|s\.whatsapp\.net|lid)$/.test(q)) return q;
  const n = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const m = Object.values(grupos).filter(g => n(g.subject).includes(n(q)));
  return m.length === 1 ? m[0].id : null;
}

async function despachar() {
  if (!sock || !sock.user) return;
  for (const f of fs.readdirSync(SAL).filter(x => x.endsWith('.json')).sort()) {
    const p = path.join(SAL, f); let j;
    try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { continue; }
    // Ronald 29-11: «si puedes eliminar, elimina ese mensaje para todos». {"borrar": "<id del mensaje que envió el robot>"} → se borra para todos.
    if (j.borrar) {
      try { const m = leerIds()[j.borrar]; if (!m) { log('BORRAR_SIN_ID', j.borrar); fs.renameSync(p, path.join(ENV, f)); continue; }
            await sock.sendMessage(m.jid, { delete: { remoteJid: m.jid, fromMe: true, id: j.borrar } }); fs.renameSync(p, path.join(ENV, f)); log('BORRADO', j.borrar, m.archivo); }
      catch (e) { log('BORRAR_ERROR', f, e.message); }
      continue;
    }
    // Ronald 9-12: «modifica el mensaje en el grupo». {editar: <id del mensaje>, texto, mencionar} edita un mensaje que ya mandó el robot.
    if (j.editar) {
      try { const m = leerIds()[j.editar]; if (!m) { log('EDITAR_SIN_ID', j.editar); fs.renameSync(p, path.join(ENV, f)); continue; }
            const men = (j.mencionar || []).map(n => String(n).replace(/\D/g, '')).filter(Boolean);
            const txt = (j.texto || '') + (men.length ? '\n\n' + men.map(n => '@' + n).join(' ') : '');
            await sock.sendMessage(m.jid, { text: txt, mentions: men.map(n => n + '@s.whatsapp.net'), edit: { remoteJid: m.jid, fromMe: true, id: j.editar } });
            fs.renameSync(p, path.join(ENV, f)); log('EDITADO', j.editar, m.archivo); }
      catch (e) { log('EDITAR_ERROR', f, e.message); }
      continue;
    }
    const conf = (() => { try { return fs.readFileSync(path.join(BASE, 'grupo.txt'), 'utf8').trim(); } catch (e) { return ''; } })();
    const jid = buscaGrupo(j.grupo || conf || process.env.WA_GRUPO || '');
    if (!jid) { log('SIN_GRUPO', f, j.grupo); continue; }
    // Ronald 30-11: «no estás autorizado a escribir en otros grupos, solo ESTRATÉGICO, Toro Verde y a Ronald al interno».
    // (El grupo de comprobantes se mantiene porque ahí el robot pone los pagos que Ronald aprueba, 26-11.)
    // Ronald 8-12: también el grupo de despachos de Supli (RONALDO ESCOBAR - SUPLI), solo para el reporte de pedidos quietos de las 4:30 p. m.
    { const nom = ((grupos[jid] || {}).subject || '').toUpperCase();
      const ok = jid.endsWith('@s.whatsapp.net') ? jid.startsWith('573218940042') : /ESTRATEGICO|ESTRATÉGICO|EL TORO CDR|TORO VERDE|COMPROBANTES DE PAGO|SUPP?LI/.test(nom);
      if (!ok) { log('BLOQUEADO_GRUPO_NO_AUTORIZADO', f, nom || jid); fs.renameSync(p, path.join(ENV, 'BLOQUEADO_' + f)); continue; } }
    try {
      // Ronald 26-11: «mencionar a Ronaldo, a Karen y a Leidy» → @ en el texto + mentions (números en /tmp/wa/mencionar.txt o en j.mencionar)
      const men = (j.mencionar || (() => { try { return fs.readFileSync(path.join(BASE, 'mencionar.txt'), 'utf8').split(/\s+/).filter(Boolean); } catch (e) { return []; } })()).map(n => n.replace(/\D/g, '')).filter(Boolean);
      const mentions = men.map(n => n + '@s.whatsapp.net');
      const txt = (j.texto || '') + (men.length ? '\n\n' + men.map(n => '@' + n).join(' ') : '');
      const enviado = (j.imagen && fs.existsSync(j.imagen)) ? await sock.sendMessage(jid, { image: fs.readFileSync(j.imagen), caption: txt, mentions })
                                                            : await sock.sendMessage(jid, { text: txt, mentions });
      try { const ids = leerIds(); ids[enviado.key.id] = { ...j, archivo: f, jid, cuando: Date.now() }; fs.writeFileSync(IDS, JSON.stringify(ids)); } catch (e) {}
      fs.renameSync(p, path.join(ENV, f)); log('ENVIADO', f);
      await new Promise(r => setTimeout(r, 2500));  // despacio, como una persona
    } catch (e) { log('ENVIO_ERROR', f, e.message); }
  }
}
process.on('unhandledRejection', e => log('ERROR', e && e.message)); process.on('uncaughtException', e => log('ERROR', e && e.message));
// Ronald 26-11: «si yo respondo por WhatsApp confirmado, o que sí está el dinero, o aprobado, tú puedes despacharlo y registrarlo».
// Escucha SOLO el grupo configurado; guarda cada respuesta que CITA un comprobante enviado por el robot en /tmp/wa/respuestas/*.json.
// abonos.py decide (solo vale si responde Ronald) y hace el trabajo en Dropi. Este programa no decide nada.
const IDS = path.join(BASE, 'ids.json'), RESP = path.join(BASE, 'respuestas'); fs.mkdirSync(RESP, { recursive: true });
function leerIds(){ try { return JSON.parse(fs.readFileSync(IDS, 'utf8')); } catch (e) { return {}; } }
function escuchar(){ if (!sock) return; sock.ev.on('messages.upsert', ({ messages, type }) => { log('UPSERT', type, (messages || []).length, (messages || []).map(x => (x.key || {}).remoteJid + (x.key && x.key.fromMe ? '(yo)' : '')).join(' ').slice(0, 160)); /* 16-12: si en el mismo lote (al reconectar llegan juntos) habló alguien de CDR en Supli, el robot calla para todo el lote */ for (const x of messages || []) { try { const sj=(grupos[(x.key||{}).remoteJid]||{}).subject||''; const qn0=((x.key||{}).participant||'').split('@')[0].split(':')[0]; if (/SUPP?LI/i.test(sj) && !(x.key||{}).fromMe && (/leidy|karen|ronald/i.test(x.pushName||'') || ['573218940042','573206357423','573234209080'].includes(qn0))) { global.cdrHablo = global.cdrHablo || {}; global.cdrHablo[x.key.remoteJid] = Date.now(); } } catch(e){} } for (const m of messages || []) { try {
  if (m.key.remoteJid && m.key.remoteJid.endsWith('@g.us') && !m.key.fromMe) log('MSG_GRUPO', (grupos[m.key.remoteJid] || {}).subject || m.key.remoteJid, m.pushName || '', m.message ? Object.keys(m.message).join(',') : 'SIN_CONTENIDO(no descifrado)', ((m.message || {}).conversation || ((m.message || {}).extendedTextMessage || {}).text || '').slice(0, 120));
  if (!m.message || m.key.fromMe) continue;
  // Ronald 26-11: si mencionan al agente en cualquier grupo, responde (responder.py)
  try { const mm = m.message, ci = (mm.extendedTextMessage || mm.imageMessage || {}).contextInfo || {}, men = ci.mentionedJid || [];
    const yo = [(sock.user.id || '').split(':')[0].split('@')[0], (sock.user.lid || '').split(':')[0].split('@')[0]].filter(Boolean);
    const tx = mm.conversation || (mm.extendedTextMessage || {}).text || (mm.imageMessage || {}).caption || '';
    // Ronald 26-11: también por chat PRIVADO a este número (solo Ronald)
    const privado = !m.key.remoteJid.endsWith('@g.us') && (m.key.remoteJid.startsWith('573218940042') || m.key.remoteJid.startsWith('94502349988013') || (m.key.remoteJidAlt || '').startsWith('573218940042') || /ronald/i.test(m.pushName || ''));
    if (privado && tx) { const datos = JSON.stringify({ pregunta: tx, quien: m.pushName || 'Ronald', quien_num: '', grupo: m.key.remoteJid, grupo_nombre: 'chat privado' });
      const ch = require('child_process').spawn('python3', ['-I', path.join(BASE, 'responder.py')], { cwd: BASE }); ch.stdin.end(datos);
      ch.stdout.on('data', d => log('RESPONDER', String(d).trim().slice(0, 120))); log('PRIVADO', m.pushName || '', tx.slice(0, 60)); continue; }
    if (m.key.remoteJid.endsWith('@g.us') && (men.some(j => yo.includes(j.split('@')[0].split(':')[0])) || yo.some(n => tx.includes('@' + n)))) {
      const quien_num = (m.key.participantPn || m.key.participantAlt || m.key.participant || '').split('@')[0].split(':')[0];
      // Ronald 26-11: «solo si lo pregunta Ronaldo; a nadie más le puedes responder tú como bot cosas del sistema»
      // Ronald 8-12: en el grupo de Supli el robot de despachos conversa con la bodega (solo de despachos), con quien lo mencione.
      const esSupli = /SUPP?LI/i.test((grupos[m.key.remoteJid] || {}).subject || '');
      if (!esSupli && !(['573218940042', '94502349988013'].includes(quien_num) || /ronald/i.test(m.pushName || ''))) { log('MENCION_IGNORADA', m.pushName || '', quien_num); continue; }
      const mCDR = /leidy|karen|ronald/i.test(m.pushName || '') || ['573218940042', '573206357423', '573234209080'].includes(quien_num);
      if (esSupli && mCDR) { global.cdrHablo = global.cdrHablo || {}; global.cdrHablo[m.key.remoteJid] = Date.now(); }
      if (esSupli && !mCDR && global.cdrHablo && Date.now() - (global.cdrHablo[m.key.remoteJid] || 0) < 3 * 3600 * 1000) { log('SUPLI_CALLA', m.pushName || '', 'una persona de CDR está atendiendo'); continue; }
      const datos = JSON.stringify({ pregunta: tx.replace(/@\d+/g, '').trim(), quien: m.pushName || '', quien_num: /^57\d{10}$/.test(quien_num) ? quien_num : '', grupo: m.key.remoteJid, grupo_nombre: (grupos[m.key.remoteJid] || {}).subject || '', modo: esSupli ? 'supli' : '' });
      const ch = require('child_process').spawn('python3', ['-I', path.join(BASE, 'responder.py')], { cwd: BASE }); ch.stdin.end(datos);
      ch.stdout.on('data', d => log('RESPONDER', String(d).trim().slice(0, 120))); log('MENCION', m.pushName || '', tx.slice(0, 60)); continue;
    } } catch (e) { log('MENCION_ERROR', e.message); }
  const msg = m.message, ctx = (msg.extendedTextMessage || msg.imageMessage || msg.videoMessage || {}).contextInfo || {};
  // Ronald 26-11: «si selecciono tu mensaje y te respondo, es como un hilo de conversación y tienes que responder; ahí no me toca mencionarte»
  { const qm = ctx.quotedMessage || {}, qt = qm.conversation || (qm.extendedTextMessage || {}).text || (qm.imageMessage || {}).caption || '';
    const yoIds = [(sock.user.id || '').split(':')[0].split('@')[0], (sock.user.lid || '').split(':')[0].split('@')[0]].filter(Boolean);
    const citaAlBot = !!ctx.stanzaId && ((ctx.participant && yoIds.includes(ctx.participant.split('@')[0].split(':')[0])) || !!leerIds()[ctx.stanzaId]);
    const esComprobante = /Comprobante/i.test(qt) && /Pedido Dropi:\s*\d+/.test(qt);
    const qn = (m.key.participantPn || m.key.participantAlt || m.key.participant || m.key.remoteJid || '').split('@')[0].split(':')[0];
    const esRonald = ['573218940042', '94502349988013'].includes(qn) || /ronald/i.test(m.pushName || '');
    const tx2 = msg.conversation || (msg.extendedTextMessage || {}).text || '';
    const enSupli = /SUPP?LI/i.test((grupos[m.key.remoteJid] || {}).subject || '');
    const esCDR = esRonald || /leidy|karen|ronald/i.test(m.pushName || '') || ['573206357423', '573234209080'].includes(qn);
    if (enSupli && esCDR) { global.cdrHablo = global.cdrHablo || {}; global.cdrHablo[m.key.remoteJid] = Date.now(); }
    const cdrReciente = enSupli && !esRonald && global.cdrHablo && (Date.now() - (global.cdrHablo[m.key.remoteJid] || 0) < 3 * 3600 * 1000);
    if (cdrReciente && citaAlBot) { log('SUPLI_CALLA', m.pushName || '', 'una persona de CDR está atendiendo'); continue; }
    // Ronald 9-12: si en Supli alguien cita el reporte solo para MENCIONAR a otra persona (sin texto), el robot no responde.
    if (citaAlBot && enSupli && !tx2.replace(/@\d+/g, '').replace(/[^\p{L}\d]/gu, '').trim()) { log('SUPLI_SOLO_MENCION', m.pushName || ''); continue; }
    // y en Supli a Ronald no le contesta el robot: Ronald habla con la bodega.
    if (citaAlBot && enSupli && esRonald) { log('SUPLI_RONALD_HABLA', m.pushName || ''); continue; }
    if (citaAlBot && !esComprobante && (esRonald || enSupli) && tx2) {
      const datos = JSON.stringify({ pregunta: tx2.replace(/@\d+/g, '').trim(), contexto: qt.slice(0, 1500), quien: m.pushName || 'Ronald', quien_num: /^57\d{10}$/.test(qn) ? qn : '', grupo: m.key.remoteJid, grupo_nombre: (grupos[m.key.remoteJid] || {}).subject || 'chat privado', modo: (enSupli && !esRonald) ? 'supli' : '' });
      const ch = require('child_process').spawn('python3', ['-I', path.join(BASE, 'responder.py')], { cwd: BASE }); ch.stdin.end(datos);
      ch.stdout.on('data', d => log('RESPONDER', String(d).trim().slice(0, 120))); log('HILO', m.pushName || '', tx2.slice(0, 60)); continue; }
    // Ronald 9-12: «cuando un humano hable, deja que él hable; tú solo los reportes». Ya no lee ni contesta todo el grupo por su cuenta.
  }
  let ref = ctx.stanzaId && leerIds()[ctx.stanzaId];
  if (!ref && ctx.quotedMessage){ const q = ctx.quotedMessage, qt = q.conversation || (q.extendedTextMessage || {}).text || (q.imageMessage || {}).caption || '';
    if (/Comprobante de anticipo/i.test(qt) && /Pedido Dropi:\s*\d+/.test(qt)) ref = { texto: qt }; }
  if (!ref) continue;
  const texto = msg.conversation || (msg.extendedTextMessage || {}).text || (msg.imageMessage || {}).caption || '';
  const r = { texto, quien: m.key.participant || '', quien_pn: m.key.participantPn || m.key.participantAlt || '', nombre: m.pushName || '', fecha: Date.now(), ref };
  fs.writeFileSync(path.join(RESP, Date.now() + '_' + (m.key.id || '') + '.json'), JSON.stringify(r)); log('RESPUESTA', r.nombre, texto.slice(0, 60));
  try { require('child_process').execFile('python3', ['-I', path.join(BASE, 'abonos.py'), '--enviar'], { cwd: BASE, timeout: 300000 }, (e, so) => log('ABONOS', (so || '').trim().slice(-160))); } catch (e) {}
} catch (e) { log('RESPUESTA_ERROR', e.message); } } }); }
const _iniciar = iniciar; iniciar = async function(){ await _iniciar(); escuchar(); };
iniciar(); setInterval(despachar, 20000);
