(function () {
  /* ===== CONFIGURACIÓN: cambie aquí precios, fechas y contacto ===== */
  var CONFIG = {
    despacho: '2027-01-15T00:00:00-05:00',  // día en que sale el primer despacho y cierra la preventa
    precioNormal: 119000,
    precioVip: 95000,          // precio que paga la lista VIP el día del lanzamiento
    lote: 1000,                // bolsas del primer lote
    whatsapp: '573137938680',  // número de Toro Verde con indicativo, sin +
    grupoVip: 'https://chat.whatsapp.com/FNRbSIBAlEKB5xgb107nSp',              // enlace de invitación al grupo o canal VIP de WhatsApp (opcional)
    endpoint: '',              // URL que recibe los registros VIP (Google Apps Script, Zapier, Make). Opcional
    planes: [
      { variante: '68913843175611', nombre: 'x1 · 1 bolsa', bolsas: 1, precio: 59900, items: ['250 g de cebo granulado', 'Para 1 o 2 hormigueros'] },
      { variante: '68913843241147', nombre: 'x2 · 2 bolsas', bolsas: 2, precio: 109900, badge: 'Recomendado', items: ['500 g de cebo granulado', 'Cada bolsa le sale a $54.950', 'Un solo envío para las 2 bolsas', 'Para la casa y el lote'] },
      { variante: '68913843208379', nombre: 'x3 · 3 bolsas', bolsas: 3, precio: 149900, items: ['750 g de cebo granulado', 'Mejor precio: $49.967 por bolsa', 'Un solo envío para las 3 bolsas', 'Para fincas y cultivos'] }
    ]
  };
  var IMG = window.AX_IMG || 'https://cdn.shopify.com/s/files/1/0687/6096/1211/files/';
  var VID = window.AX_VID || (IMG + 'ax3-bolsa-s.mp4');
  /* ================================================================== */

  var root = document.getElementById('ax');
  /* Ocultar el sello de la app Instant solo en esta página, y dejar el pago encima de todo */
  (function () {
    var st = document.createElement('style');
    st.textContent = 'a[href*="instant.so"],[class*="instant-badge"],[id*="instant-badge"],[class*="InstantBadge"]{display:none!important}' +
      '.ax .sticky{z-index:2147483000}' +
      '.ax .sticky .axPay{flex-direction:column;line-height:1.05;max-width:260px;min-height:60px;font-size:20px;animation:axGlow 2.6s ease-in-out infinite}' +
      '@keyframes axGlow{0%,100%{box-shadow:0 0 0 0 rgba(200,255,61,.55)}50%{box-shadow:0 0 0 8px rgba(200,255,61,0)}}' +
      '@media (prefers-reduced-motion:reduce){.ax .sticky .axPay{animation:none}}' +
      '.ax section{padding-top:30px;padding-bottom:30px}' +
      '.ax .hero{padding:0 0 4px}.ax .hero .bg{height:min(40svh,380px)}.ax .hero .w{margin-top:-48px}' +
      '.ax .hero h1{font-size:clamp(42px,11.5vw,84px);margin:6px 0 10px;line-height:.92}.ax .hero .sub{order:0;margin:0 0 12px;font-size:16px}' +
      '.ax .price{margin-bottom:8px}.ax .price .now{font-size:clamp(56px,14vw,88px)}' +
      '.ax .hl{order:3;width:100%;display:flex;gap:8px;align-items:flex-start;margin:4px 0 14px;font-size:15px;line-height:1.35;color:var(--lichen)}.ax .hl b{color:#fff}.ax .hl .ico{flex:none;color:var(--lime);width:20px;height:20px;margin-top:1px}' +
      '.ax h2{font-size:clamp(30px,7.4vw,54px);margin:0 0 14px}' +
      '.ax .pls{display:grid;gap:10px;max-width:620px;margin:0 auto}' +
      '.ax .pl{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 14px 14px 16px;border-radius:18px;background:var(--moss);border:1.5px solid var(--line);color:inherit;text-decoration:none;transition:transform .15s}' +
      '.ax .pl:active{transform:scale(.98)}.ax .pl.big{border-color:var(--lime);background:linear-gradient(160deg,#1c3d12,var(--moss) 70%)}' +
      '.ax .pl-l{display:grid;gap:2px;min-width:0}.ax .pl-l em{justify-self:start;font-style:normal;background:var(--lime);color:#0a1a05;font-weight:800;font-size:12px;padding:3px 9px;border-radius:99px;margin-bottom:3px}' +
      '.ax .pl-l b{font:900 italic 26px/1 var(--d)}.ax .pl-l small{font-size:13px;color:var(--lichen)}.ax .pl-l .sv{color:#ff9a90;font-weight:700}' +
      '.ax .pl-r{display:grid;justify-items:end;gap:6px;flex:none}.ax .pl-r strong{font:900 italic 32px/1 var(--d);color:var(--lime)}' +
      '.ax .pl-r .go{display:inline-flex;align-items:center;gap:4px;background:var(--lime);color:#06140c;font-weight:800;font-size:15px;padding:8px 14px;border-radius:99px}.ax .pl-r .go .ico{width:16px;height:16px}' +
      '.ax .note{display:flex;gap:8px;max-width:620px;margin:14px auto 0;font-size:14px;line-height:1.4;color:var(--lichen)}.ax .note .ico{flex:none;width:18px;height:18px;color:var(--lime);margin-top:1px}' +
      '.ax .vip2 .w{max-width:620px}.ax .vip2 .sub{margin:0 0 14px;font-size:16px}.ax .vipf{margin-top:0}' +
      '.ax .tr{order:5;width:100%;list-style:none;margin:14px 0 0;padding:12px 14px;display:grid;gap:8px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.03)}.ax .tr li{display:flex;gap:8px;font-size:13.5px;line-height:1.35;color:var(--lichen)}.ax .tr b{color:var(--bone)}.ax .tr .ico{flex:none;width:17px;height:17px;color:var(--lime);margin-top:1px}' +
      '.ax .hero .cd{order:3;margin:6px 0 10px;gap:6px}.ax .hero .cd div{padding:7px 4px 5px}.ax .hero .cd b{font-size:clamp(22px,6vw,30px)}.ax .hero .cd .lb{font-size:13px;margin:0}' +
      '.ax .chip.pre{background:var(--lime);color:#06140c;border-color:var(--lime);font-size:15px;padding:8px 14px}.ax .chip.pre i{background:#06140c}' +
      '.ax .prl{order:3;margin:2px 0 4px;font:800 15px Barlow,sans-serif;color:var(--lime)}' +
      '.ax .hit{order:0;display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 10px}.ax .hit span{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:10px;background:rgba(200,243,29,.12);border:1px solid rgba(200,243,29,.35);font-weight:800;font-size:14.5px;color:var(--bone)}.ax .hit .ico{width:16px;height:16px;color:var(--lime)}' +
      '.ax .vipl{text-align:center;font-size:14.5px;color:var(--lichen);text-decoration:none;padding:4px 0}.ax .vipl b{color:var(--lime);text-decoration:underline;text-underline-offset:3px}' +
      '.ax button.pl{width:100%;font:inherit;text-align:left;cursor:pointer;appearance:none}' +
      '.ax .pl .rd{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid var(--lichen);margin-right:2px}.ax .pl.on{border-color:var(--lime);box-shadow:0 0 0 2px var(--lime) inset}.ax .pl.on .rd{border-color:var(--lime);background:radial-gradient(circle,var(--lime) 0 45%,transparent 50%)}' +
      '.ax .pl-l{flex:1}.ax .qty{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:620px;margin:12px auto 0;font-size:14.5px;color:var(--lichen)}' +
      '.ax .stp{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;flex:none}.ax .stp button{width:44px;height:44px;border:0;background:var(--moss);color:var(--bone);font:700 22px Barlow,sans-serif;cursor:pointer}.ax .stp output{min-width:40px;text-align:center;font:800 18px Barlow,sans-serif}' +
      '.ax .sum{max-width:620px;margin:14px auto 0;padding:14px;border-radius:18px;background:var(--moss);border:1.5px solid var(--lime);display:grid;gap:12px}.ax .sum>div{display:grid;gap:2px}.ax .sum small{font-size:13.5px;color:var(--lichen)}.ax .sum b{font:900 italic 40px/1 var(--d);color:var(--lime)}' +
      '.ax .ok-t{margin:8px 0 0;font-size:12px;line-height:1.4;color:var(--lichen);text-align:center}' +
      '.ax .dif .w{max-width:720px}.ax .vs{display:grid;gap:10px}@media(min-width:700px){.ax .vs{grid-template-columns:1fr 1fr}}' +
      '.ax .vs>div{padding:16px;border-radius:18px}.ax .vs b{display:block;font:900 italic 24px/1.05 var(--d);margin-bottom:10px}.ax .vs ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:15px;line-height:1.35}' +
      '.ax .vs-a{background:rgba(255,59,48,.07);border:1px solid rgba(255,59,48,.35);color:var(--lichen)}.ax .vs-a b{color:#ff9a90}.ax .vs-a li{padding-left:22px;position:relative}.ax .vs-a li:before{content:"✕";position:absolute;left:0;color:#ff6b61;font-weight:800}' +
      '.ax .vs-b{background:linear-gradient(160deg,#1c3d12,var(--moss) 70%);border:1.5px solid var(--lime)}.ax .vs-b b{color:var(--lime)}.ax .vs-b li{display:flex;gap:8px}.ax .vs-b .ico{flex:none;width:18px;height:18px;color:var(--lime);margin-top:2px}' +
      '.ax .use{margin-top:12px;padding:14px 16px;border-radius:16px;border:1px dashed var(--line);font-size:15px;line-height:1.4;color:var(--lichen)}.ax .use b{color:var(--bone)}.ax .rinde{margin:10px 0 0;font-size:13.5px;color:var(--lichen)}' +
      '.ax .rnd{margin-top:12px;padding:16px;border-radius:18px;background:var(--moss);border:1px solid var(--line)}.ax .rnd>b{display:block;font:900 italic 22px/1.1 var(--d);color:var(--bone)}.ax .rnd p{margin:8px 0 0;font-size:15px;line-height:1.4;color:var(--lichen)}.ax .rnd p b{color:var(--lime)}' +
      '.ax .rnd-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.ax .rnd-g span{display:grid;justify-items:center;text-align:center;gap:2px;padding:10px 4px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid var(--line);font-size:12.5px;font-weight:700;line-height:1.2}.ax .rnd-g strong{font:900 italic 34px/1 var(--d);color:var(--lime)}.ax .rnd-g small{font-weight:500;color:var(--lichen);font-size:11.5px}' +
      '.ax .rnd1{order:0;margin:0 0 12px;padding:8px 12px;border-left:3px solid var(--lime);background:rgba(200,243,29,.08);font:700 16px Barlow,sans-serif;color:var(--bone)}.ax .rnd1 b{color:var(--lime)}' +
      '.ax .pain{order:0;margin:12px 0 0;font:600 italic 17px/1.35 Barlow,sans-serif;color:#ffb4ad;text-shadow:0 2px 12px rgba(0,0,0,.6)}' +
      '.ax .faq .w{max-width:720px}.ax .faq details p{font-size:15px}.ax .legal{margin:18px 0 0;font-size:12.5px;line-height:1.45;color:var(--lichen);opacity:.85}';
    document.head.appendChild(st);
    function esSello(e) { var t = (e.textContent || '').replace(/\s+/g, ' ').trim(); return t.length < 40 && /instant/i.test(t) && /(built|made|hecho|creado|powered)/i.test(t); }
    var hechas = {};
    /* No se toca el sello (Instant lo vuelve a poner si cambia): se oculta con una regla de estilo que lo describe por sus atributos */
    function regla(e) {
      var sel = 'body > ' + e.tagName.toLowerCase();
      for (var k = 0; k < e.attributes.length; k++) { var a = e.attributes[k]; if (a.name !== 'style') sel += '[' + a.name + '="' + String(a.value).replace(/["\\]/g, '\\$&') + '"]'; }
      if (hechas[sel]) return; hechas[sel] = 1;
      try { st.sheet.insertRule(sel + '{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}', st.sheet.cssRules.length); } catch (_) {}
    }
    function limpiar() {
      var els = document.body.children;
      for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.id !== 'ax' && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && esSello(e)) regla(e); }
    }
    limpiar();
    if ('MutationObserver' in window) { var mo = new MutationObserver(limpiar); mo.observe(document.body, { childList: true }); }
    setTimeout(limpiar, 1500); setTimeout(limpiar, 4000);
  })();
  if (!root) return;
  var cop = function (n) { return '$' + n.toLocaleString('es-CO'); };
  var ico = function (id) { return '<svg class="ico' + (id === 'wa' ? ' wa' : '') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };
  var pic = function (name, alt, w, h, eager, sizes) {
    var u = IMG + 'ax3-' + name + '.webp';
    return '<img src="' + u + '?width=1000" srcset="' + u + '?width=600 600w, ' + u + '?width=1000 1000w, ' + u + '?width=1600 1600w" sizes="' + (sizes || '(min-width: 900px) 50vw, 100vw') + '" alt="' + alt + '" width="' + w + '" height="' + h + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
  };
  var base = CONFIG.planes[0];
  var off = Math.round((1 - base.precio / CONFIG.precioNormal) * 100);
  var buy = function (p) { return '/cart/' + p.variante + ':1'; };
  /* N bolsas = paquetes de 3 + uno de 2 o de 1, siempre al mejor precio */
  var combo = function (n) {
    var P = CONFIG.planes, t = Math.floor(n / 3), r = n % 3, parts = [], total = t * P[2].precio;
    if (t) parts.push(P[2].variante + ':' + t);
    if (r === 2) { parts.push(P[1].variante + ':1'); total += P[1].precio; }
    if (r === 1) { parts.push(P[0].variante + ':1'); total += P[0].precio; }
    return { url: '/cart/' + parts.join(','), total: total };
  };
  var wa = function (msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg); };
  var waDuda = wa('Hola Toro Verde, tengo una pregunta sobre la preventa de ARRIERXTRA: ');
  var cd = function (label) {
    return '<div class="cd" aria-live="off">' + (label ? '<p class="lb">' + label + '</p>' : '') +
      '<div><b data-k="d">--</b><span>días</span></div><div><b data-k="h">--</b><span>horas</span></div><div><b data-k="m">--</b><span>min</span></div><div><b data-k="s">--</b><span>seg</span></div></div>';
  };

  var sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>' +
    '<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>' +
    '<symbol id="i-swipe" viewBox="0 0 24 24"><path d="M4 12h14M14 7l5 5-5 5"/></symbol>' +
    '<symbol id="i-leaf" viewBox="0 0 48 48"><path d="M10 38C10 20 22 10 40 9c0 18-10 29-28 29"/><path d="M10 38l16-16"/></symbol>' +
    '<symbol id="i-mound" viewBox="0 0 48 48"><path d="M4 36c6-12 14-18 20-18s14 6 20 18"/><ellipse cx="24" cy="30" rx="4" ry="2"/><path d="M4 40h40"/></symbol>' +
    '<symbol id="i-drain" viewBox="0 0 48 48"><path d="M14 8h20l-3 10H17z"/><path d="M24 18v8"/><path d="M24 30c-3 4-3 6 0 7 3-1 3-3 0-7z"/><path d="M8 42h32"/></symbol>' +
    '<symbol id="i-glove" viewBox="0 0 48 48"><path d="M16 42V22a3 3 0 016 0v-8a3 3 0 016 0v8-10a3 3 0 016 0v12-6a3 3 0 016 0v14c0 8-5 12-12 12h-6c-4 0-6-2-6-2z"/><path d="M16 36h18"/></symbol>' +
    '<symbol id="i-sunset" viewBox="0 0 48 48"><path d="M10 32a14 14 0 0128 0"/><path d="M4 32h40M10 38h28M16 44h16M24 8v6M9 15l4 4M39 15l-4 4"/></symbol>' +
    '<symbol id="i-trail" viewBox="0 0 48 48"><path d="M4 30c8-2 14 2 22 0s12-4 18-2" stroke-dasharray="2 4"/><rect x="12" y="18" width="5" height="4" rx="1"/><rect x="22" y="16" width="5" height="4" rx="1"/><rect x="32" y="18" width="5" height="4" rx="1"/></symbol>' +
    '<symbol id="i-nohole" viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="13" ry="6"/><circle cx="24" cy="24" r="20"/><path d="M10 10l28 28"/></symbol>' +
    '<symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></symbol>' +
    '<symbol id="i-truck" viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></symbol>' +
    '<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 19l1.4-4A8 8 0 1112 20a8 8 0 01-4-1z"/><path d="M9 11h6M9 14h4"/></symbol>' +
    '<symbol id="i-ruler" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/></symbol>' +
    '<symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/></symbol>' +
    '<symbol id="i-wa" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/></symbol>' +
    '</svg>';

  var tickItems = ['Prelanzamiento ARRIERXTRA', 'Primer lote de ' + CONFIG.lote.toLocaleString('es-CO') + ' bolsas', cop(base.precio) + ' pagando hoy', 'Despacho desde el 15 de enero', 'Envío: lo paga al recibir', 'Precio normal 1 bolsa ' + cop(CONFIG.precioNormal)];
  var tick = tickItems.map(function (t) { return '<span><i></i>' + t + '</span>'; }).join('');

  var chip = function (t, bg, fg, extra) { return '<span style="display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:8px;background:' + bg + ';color:' + fg + ';font:800 13px/1 Barlow,system-ui,sans-serif;letter-spacing:.01em;' + (extra || '') + '">' + t + '</span>'; };
  var payRow = function (order) { return '<div style="' + (order ? 'order:' + order + ';width:100%;' : '') + 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:12px"><span style="font-size:13px;color:var(--lichen);margin-right:2px">Pague con</span>' +
    chip('<i style="width:8px;height:8px;border-radius:50%;background:#da0081"></i>Nequi', '#210049', '#fff') +
    chip('Bancolombia', '#fdda24', '#111') +
    chip('PSE', '#fff', '#0b4f9c') +
    chip('VISA', '#1a1f71', '#fff', 'font-style:italic') +
    chip('<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#eb001b"></i><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#f79e1b;margin-left:-10px;mix-blend-mode:multiply"></i>Mastercard', '#fff', '#111') +
    '</div>'; };
  var plans = CONFIG.planes.map(function (p, k) {
    var antes = CONFIG.precioNormal * p.bolsas;
    var det = p.bolsas > 1 ? cop(Math.round(p.precio / p.bolsas)) + ' c/u · un solo envío' : 'Antes ' + cop(antes);
    return '<button type="button" class="pl' + (p.badge ? ' big' : '') + (k === 0 ? ' on' : '') + '" data-n="' + p.bolsas + '" aria-pressed="' + (k === 0) + '">' +
      '<span class="rd" aria-hidden="true"></span>' +
      '<span class="pl-l">' + (p.badge ? '<em>' + p.badge + '</em>' : '') + '<b>' + p.bolsas + (p.bolsas > 1 ? ' bolsas' : ' bolsa') + '</b><small>' + det + '</small><small class="sv">Ahorra ' + cop(antes - p.precio) + '</small></span>' +
      '<span class="pl-r"><strong>' + cop(p.precio) + '</strong></span></button>';
  }).join('');

  var faq = [
    ['¿Cuándo me llega?', 'Despachamos desde el 15 de enero, en el orden en que se pagaron los pedidos. El tiempo de entrega depende de la transportadora y de su municipio.'],
    ['¿Cuánto cuesta el envío?', 'Hoy solo paga la bolsa. El envío cuesta entre $10.000 y $18.000 según su municipio y lo paga usted al recibir, directo a la transportadora. Si lleva 2 o 3 bolsas, paga un solo envío. Al despachar le enviamos la guía.'],
    ['¿Es seguro pagar aquí?', 'Sí. El pago lo procesa Wompi, la pasarela de pagos de Bancolombia. Toro Verde no ve los datos de su tarjeta ni de su cuenta. Apenas se aprueba, le llega la confirmación del pedido a su correo.'],
    ['¿Es seguro con mis animales y mis hijos?', 'Es categoría toxicológica IV. Como todo producto para plagas, se guarda lejos de niños y animales y se aplica solo en el suelo, en los caminos de la hormiga.']
  ].map(function (q) { return '<details><summary>' + q[0] + ico('plus') + '</summary><p>' + q[1] + '</p></details>'; }).join('');


  root.innerHTML = sprite +
  '<div class="tick" aria-hidden="true"><div>' + tick + tick + '</div></div>' +

  /* HERO */
  '<section class="hero" id="inicio"><div class="bg">' + pic('lanzamiento', 'Bolsa de ARRIERXTRA de 250 g sobre un tronco en una finca al atardecer', 1024, 1536, true, '(min-width: 900px) 55vw, 100vw') + '</div>' +
    '<div class="w"><div>' +
      '<span class="chip pre"><i></i>Prelanzamiento · primer lote</span>' +
      '<p class="pain">Le echó veneno, mató las de afuera… y a la semana el camino volvió a salir.</p>' +
      '<h1>Ellas mismas acaban su colonia.</h1>' +
      '<p class="sub">ARRIERXTRA huele a naranja. La arriera lo carga como comida, lo mete al nido y se lo pasan de boca en boca hasta llegar a:</p>' +
            '<div class="hit"><span>' + ico('check') + 'Las obreras</span><span>' + ico('check') + 'La reina</span><span>' + ico('check') + 'El hongo</span></div>' +
      '<p class="rnd1">1 bolsa rinde para <b>6 m² de hormiguero</b></p>' +
      '<p class="prl">Precio de prelanzamiento</p>' +
      '<div class="price"><span class="now">' + cop(base.precio) + '</span><span class="meta"><span style="display:block;font:500 12px var(--m);color:var(--lichen)">Precio normal</span><s>' + cop(CONFIG.precioNormal) + '</s><span class="off">-' + off + '%</span></span></div>' +
      cd('Faltan para el lanzamiento') +
      '<p class="hl">' + ico('truck') + '<span>Despacho desde el <b>15 de enero</b>. Envío de $10.000 a $18.000, lo paga al recibir.</span></p>' +
      '<div class="acts"><a class="btn" href="#comprar">Comprar ahora' + ico('arrow') + '</a><a class="vipl" href="#lista-vip">¿Prefiere esperar? <b>Entre gratis al grupo VIP</b></a></div>' + payRow(4) +
      '<ul class="tr">' +
        '<li>' + ico('lock') + '<span>Pago 100% protegido por <b>Wompi de Bancolombia</b>. No vemos los datos de su tarjeta.</span></li>' +
        '<li>' + ico('check') + '<span>Apenas paga, le llega la <b>confirmación del pedido a su correo</b>, con su número de orden.</span></li>' +
        '<li>' + ico('truck') + '<span>Al despachar le enviamos la <b>guía de la transportadora</b> para que siga su paquete.</span></li>' +
      '</ul>' +
    '</div></div></section>' +

  /* DIFERENCIA */
  '<section class="dif" id="diferencia"><div class="w">' +
    '<h2>Por qué esta vez la colonia sí cae</h2>' +
    '<div class="vs">' +
      '<div class="vs-a"><b>Veneno rápido o polvo</b><ul>' +
        '<li>Mata solo las hormigas que toca afuera.</li>' +
        '<li>La reina sigue adentro, poniendo.</li>' +
        '<li>A las semanas, el camino vuelve a salir.</li></ul></div>' +
      '<div class="vs-b"><b>ARRIERXTRA</b><ul>' +
        '<li>' + ico('check') + '<span>Tiene olor a naranja y azúcar: la obrera lo recoge como comida.</span></li>' +
        '<li>' + ico('check') + '<span>Actúa lento a propósito: entra al nido sin que la colonia se alarme.</span></li>' +
        '<li>' + ico('check') + '<span>Adentro se lo pasan de boca en boca hasta la reina y el hongo.</span></li></ul></div>' +
    '</div>' +
    '<div class="use"><b>Así de fácil:</b> al atardecer, riéguelo al lado del camino, a 20–50 cm de la boca del hormiguero. Sin bomba y sin mezclar. Con guantes y sin meterlo al hueco.</div>' +
  '</div></section>' +

  /* VIDEO */
  '<section class="vid"><div class="w" style="display:grid;gap:10px;justify-items:center;text-align:center">' +
    '<h2>Así es la bolsa</h2>' +
    '<div style="position:relative;width:min(78%,300px)">' +
    '<video id="axVid" muted loop playsinline preload="metadata" poster="' + IMG + 'ax3-bolsa-poster.webp" style="display:block;width:100%;aspect-ratio:432/768;object-fit:cover;border-radius:24px;border:1px solid var(--line);background:#0b1f14;box-shadow:0 30px 60px -30px rgba(0,0,0,.7)"><source src="' + VID + '" type="video/mp4"></video>' +
    '<button type="button" id="axSnd" aria-label="Activar el sonido del video" style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:0;background:var(--lime);color:#06140c;font:800 15px Barlow,sans-serif;cursor:pointer;box-shadow:0 10px 24px -8px rgba(0,0,0,.6)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg><span>Toque para escuchar</span></button>' +
    '</div>' +
  '</div></section>' +

  /* OFERTA */
  '<section class="offer" id="comprar"><div class="w">' +
    '<h2 style="text-align:center">Precios de prelanzamiento</h2><p class="sub" style="text-align:center;margin:-6px 0 14px">Solo para el primer lote. El 15 de enero la bolsa sube a ' + cop(CONFIG.precioNormal) + '.</p>' +
    '<div class="pls">' + plans + '</div>' +
    '<div class="qty"><span>¿Necesita más? Escoja la cantidad:</span><div class="stp"><button type="button" data-d="-1" aria-label="Una bolsa menos">−</button><output id="axN">1</output><button type="button" data-d="1" aria-label="Una bolsa más">+</button></div></div>' +
    '<div class="sum"><div><small id="axSumL">1 bolsa</small><b id="axSumT">' + cop(base.precio) + '</b><small id="axSumS">Antes ' + cop(CONFIG.precioNormal) + '</small></div>' +
    '<a class="btn full" id="axGo" href="' + buy(base) + '">' + ico('lock') + 'Ir a pagar</a></div>' +
    '<div style="display:flex;justify-content:center">' + payRow() + '</div>' +
    '<p class="note">' + ico('lock') + '<span>Pago seguro con Wompi (Bancolombia). El envío se paga aparte, al recibir. Primer lote de ' + CONFIG.lote.toLocaleString('es-CO') + ' bolsas.</span></p>' +
  '</div></section>' +

  /* LISTA VIP */
  '<section class="vip2" id="lista-vip"><div class="w">' +
    '<span class="chip"><i></i>Grupo exclusivo · entrada gratis</span><h2 style="margin-top:12px">Entre al grupo VIP de WhatsApp</h2>' +
    '<p class="sub">¿No quiere pagar todavía? Entre gratis. En el grupo avisamos primero y el 15 de enero le damos la bolsa a ' + cop(CONFIG.precioVip) + ' en vez de ' + cop(CONFIG.precioNormal) + '.</p>' +
    '<form class="vipf" id="vipForm" novalidate>' +
      '<label>Nombre completo<input name="nombre" autocomplete="name" placeholder="Ej. Carlos Gómez" required></label>' +
      '<label>WhatsApp<input name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel" placeholder="Ej. 300 123 4567" required></label>' +
      '<p class="err" role="alert"></p>' +
      '<button class="btn full" type="submit">' + ico('wa') + 'Entrar al grupo VIP</button>' +
      '<p class="ok-t">Al entrar acepta que Toro Verde le escriba por WhatsApp sobre ARRIERXTRA. Sus datos se usan solo para eso.</p>' +
      '<div class="done" aria-live="polite"><span class="ok">' + ico('check') + '</span><h3 class="doneT">Su cupo está casi listo</h3>' +
        '<p class="sub doneP"></p><a class="btn full grpBtn wagrp" target="_blank" rel="noopener" hidden>' + ico('wa') + 'Unirme al grupo VIP de WhatsApp</a>' +
        '<a class="waBtn" hidden></a></div>' +
    '</form>' +
  '</div></section>' +

  /* FAQ */
  '<section class="faq" id="preguntas"><div class="w"><h2>Preguntas</h2>' + faq + '<p class="legal">Categoría toxicológica IV. Lea la etiqueta antes de usar. Manténgase fuera del alcance de niños y animales. Aplique solo en el suelo.</p></div></section>' +

  '<div class="sticky" id="axSticky"><div><s>' + cop(CONFIG.precioNormal) + '</s><b>' + cop(base.precio) + '</b><small style="display:block;font:500 11px var(--m);color:var(--lichen);margin-top:3px">+ envío al recibir</small></div><a class="btn axPay" href="#comprar"><span style="display:flex;align-items:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Comprar ahora</span><small style="display:block;font:600 normal 11.5px Barlow,sans-serif;white-space:nowrap;opacity:.85;margin-top:3px;letter-spacing:0">Nequi · PSE · Tarjeta</small></a></div>';

  root.classList.add('js');

  /* selector de cantidad */
  (function () {
    var cards = root.querySelectorAll('.pl'), out = root.querySelector('#axN'), go = root.querySelector('#axGo');
    var L = root.querySelector('#axSumL'), T = root.querySelector('#axSumT'), S = root.querySelector('#axSumS'), n = 1;
    function set(v) {
      n = Math.max(1, Math.min(50, v)); var c = combo(n), antes = CONFIG.precioNormal * n;
      out.textContent = n; go.href = c.url;
      L.textContent = n + (n > 1 ? ' bolsas' : ' bolsa') + (n > 1 ? ' · un solo envío' : '');
      T.textContent = cop(c.total);
      S.textContent = (n > 1 ? cop(Math.round(c.total / n)) + ' c/u · ' : '') + 'Ahorra ' + cop(antes - c.total) + ' · antes ' + cop(antes);
      go.innerHTML = ico('lock') + 'Ir a pagar ' + cop(c.total);
      cards.forEach(function (b) { var on = +b.getAttribute('data-n') === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    cards.forEach(function (b) { b.addEventListener('click', function () { set(+b.getAttribute('data-n')); }); });
    root.querySelectorAll('.stp button').forEach(function (b) { b.addEventListener('click', function () { set(n + +b.getAttribute('data-d')); }); });
    go.addEventListener('click', function () { try { window.fbq && fbq('track', 'InitiateCheckout', { num_items: n, value: combo(n).total, currency: 'COP' }); } catch (_) {} });
    set(1);
  })();

  /* video: se reproduce solo cuando se ve */
  var axv = root.querySelector('#axVid'), snd = root.querySelector('#axSnd');
  if (axv && snd) {
    snd.addEventListener('click', function () {
      if (axv.muted) { axv.muted = false; axv.currentTime = 0; var pp = axv.play(); if (pp && pp.catch) pp.catch(function () {}); snd.querySelector('span').textContent = 'Silenciar'; snd.setAttribute('aria-label', 'Silenciar el video'); }
      else { axv.muted = true; snd.querySelector('span').textContent = 'Toque para escuchar'; snd.setAttribute('aria-label', 'Activar el sonido del video'); }
    });
  }
  if (axv && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { var pr = axv.play(); if (pr && pr.catch) pr.catch(function () {}); } else { axv.pause(); if (!axv.muted) { axv.muted = true; if (snd) { snd.querySelector('span').textContent = 'Toque para escuchar'; snd.setAttribute('aria-label', 'Activar el sonido del video'); } } } }); }, { threshold: 0.35 }).observe(axv);
  }

  /* cuenta regresiva */
  var T = new Date(CONFIG.despacho).getTime();
  var cells = root.querySelectorAll('.cd b[data-k]');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var timer;
  function tickCd() {
    var s = Math.max(0, Math.floor((T - Date.now()) / 1000));
    var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    cells.forEach(function (c) { c.textContent = pad(v[c.dataset.k]); });
    if (!s) clearInterval(timer);
  }
  timer = setInterval(tickCd, 1000); tickCd();

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* aparecer al bajar */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  root.querySelectorAll('[data-r],.clip').forEach(function (el) { io.observe(el); });

  /* luz que sigue el cursor */
  root.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.spot'); if (!c) return;
    var b = c.getBoundingClientRect();
    c.style.setProperty('--x', (e.clientX - b.left) + 'px'); c.style.setProperty('--y', (e.clientY - b.top) + 'px');
  }, { passive: true });

  /* parallax del hero y línea de tiempo */
  var heroImg = root.querySelector('.hero .bg img');
  var tl = root.querySelector('#tl');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (!reduced && heroImg && y < innerHeight * 1.2) heroImg.style.setProperty('--py', (y * 0.25) + 'px');
    if (tl) {
      var r = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.3)));
      tl.style.setProperty('--prog', (p * 100) + '%');
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* barra fija en celular */
  var sticky = root.querySelector('#axSticky'), seen = {};
  var so = new IntersectionObserver(function (es) {
    es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
    var on = !seen.heroActs && !seen.comprar && !seen['lista-vip']; sticky.classList.toggle('show', on); root.classList.toggle('stk', on);
  }, { threshold: 0.05 });
  var ha = root.querySelector('.hero .acts'); ha.id = 'heroActs'; so.observe(ha); so.observe(root.querySelector('#comprar')); so.observe(root.querySelector('#lista-vip'));

  /* formulario lista VIP */
  var vf = root.querySelector('#vipForm');
  vf.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = vf.elements;
    var name = f.nombre.value.trim(), city = '';
    var phone = f.whatsapp.value.replace(/[^0-9]/g, '');
    if (phone.length === 12 && phone.indexOf('57') === 0) phone = phone.slice(2);
    var err = !name ? 'Escriba su nombre.' : !/^3[0-9]{9}$/.test(phone) ? 'Escriba un celular colombiano de 10 dígitos que empiece por 3.' : '';
    vf.querySelector('.err').textContent = err;
    if (err) { if (vf.animate && !reduced) vf.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
    var lead = { nombre: name, whatsapp: phone, municipio: city, lista: 'VIP ARRIERXTRA', fecha: new Date().toISOString(), origen: location.href };
    try { var l = JSON.parse(localStorage.getItem('arrierxtra_vip') || '[]'); l.push(lead); localStorage.setItem('arrierxtra_vip', JSON.stringify(l)); } catch (_) {}
    if (CONFIG.endpoint) { try { fetch(CONFIG.endpoint, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(lead) }); } catch (_) {} }
    try { window.fbq && fbq('track', 'Lead', { content_name: 'ARRIERXTRA lista VIP' }); window.gtag && gtag('event', 'generate_lead'); } catch (_) {}
    var first = name.split(' ')[0];
    var msg = 'Hola Toro Verde, quiero confirmar mi cupo en la lista VIP de ARRIERXTRA.\nNombre: ' + name + '\nWhatsApp: ' + phone + ''; 
    vf.querySelector('.waBtn').href = wa(msg);
    vf.querySelector('.doneP').textContent = first + ', toque el botón para enviarnos su confirmación por WhatsApp. Con ese mensaje queda su cupo VIP a ' + cop(CONFIG.precioVip) + ' y el 15 de enero le escribimos al ' + phone + '.';
    var g = vf.querySelector('.grpBtn'), wb = vf.querySelector('.waBtn');
    if (CONFIG.grupoVip) { g.href = CONFIG.grupoVip; g.hidden = false; wb.classList.add('ghost'); vf.querySelector('.doneT').textContent = '¡Bienvenido al grupo VIP!'; vf.querySelector('.doneP').textContent = first + ', lo estamos llevando al grupo VIP de WhatsApp. Ahí avisamos primero el 15 de enero con su precio de ' + cop(CONFIG.precioVip) + '. Si no se abre, toque el botón verde.'; }
    vf.classList.add('sent');
    vf.querySelector('.done').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    setTimeout(irAlGrupo, 1600);
  });

  function irAlGrupo() { if (CONFIG.grupoVip) location.href = CONFIG.grupoVip; }


  /* medición */
  root.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    try {
      if (h.indexOf('/cart/') === 0) { window.fbq && fbq('track', 'InitiateCheckout', { content_name: 'ARRIERXTRA preventa', currency: 'COP' }); window.gtag && gtag('event', 'begin_checkout', { currency: 'COP' }); }
      if (h.indexOf('wa.me') > -1 && h.indexOf('VIP') === -1) { window.fbq && fbq('track', 'Contact'); }
      if (h.indexOf('wa.me') > -1 && h.indexOf('VIP') > -1) { window.fbq && fbq('track', 'Contact', { content_name: 'ARRIERXTRA confirma VIP' }); }
    } catch (_) {}
  });
})();
