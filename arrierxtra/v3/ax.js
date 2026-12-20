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
  /* ================================================================== */

  var root = document.getElementById('ax');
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

  var tickItems = ['Preventa exclusiva', 'Primer lote de ' + CONFIG.lote.toLocaleString('es-CO') + ' bolsas', cop(base.precio) + ' pagando hoy', 'Despacho desde el 15 de enero', 'Envío: lo paga al recibir', 'Precio normal 1 bolsa ' + cop(CONFIG.precioNormal)];
  var tick = tickItems.map(function (t) { return '<span><i></i>' + t + '</span>'; }).join('');

  var chip = function (t, bg, fg, extra) { return '<span style="display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:8px;background:' + bg + ';color:' + fg + ';font:800 13px/1 Barlow,system-ui,sans-serif;letter-spacing:.01em;' + (extra || '') + '">' + t + '</span>'; };
  var payRow = function (order) { return '<div style="' + (order ? 'order:' + order + ';width:100%;' : '') + 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:12px"><span style="font-size:13px;color:var(--lichen);margin-right:2px">Pague con</span>' +
    chip('<i style="width:8px;height:8px;border-radius:50%;background:#da0081"></i>Nequi', '#210049', '#fff') +
    chip('Bancolombia', '#fdda24', '#111') +
    chip('PSE', '#fff', '#0b4f9c') +
    chip('VISA', '#1a1f71', '#fff', 'font-style:italic') +
    chip('<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#eb001b"></i><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#f79e1b;margin-left:-10px;mix-blend-mode:multiply"></i>Mastercard', '#fff', '#111') +
    '</div>'; };
  var plans = CONFIG.planes.map(function (p) {
    var antes = CONFIG.precioNormal * p.bolsas;
    return '<div class="plan spot' + (p.badge ? ' big' : '') + '">' +
      (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') +
      '<h3>' + p.nombre + '</h3>' +
      '<div class="row"><span class="p">' + cop(p.precio) + '</span><span class="u">' + (p.bolsas > 1 ? cop(Math.round(p.precio / p.bolsas)) + ' c/u<br>' : '') + 'antes ' + cop(antes) + '</span></div>' +
      '<span class="s">Ahorra ' + cop(antes - p.precio) + '</span>' +
      '<ul>' + p.items.map(function (i) { return '<li>' + ico('check') + i + '</li>'; }).join('') + '</ul>' +
      '<a class="btn full" href="' + buy(p) + '">Pagar ' + cop(p.precio) + ico('arrow') + '</a>' +
      '<p style="text-align:center;font-size:14px;color:var(--lichen);margin:2px 0 0">' + ico('truck') + ' Envío aparte: $10.000 a $18.000, lo paga al recibir</p></div>';
  }).join('');

  var faq = [
    ['¿Por qué pagar hoy si llega en enero?', 'Porque el precio de ' + cop(base.precio) + ' es solo para quien paga en la preventa. El 15 de enero la bolsa pasa a ' + cop(CONFIG.precioVip) + ' para la lista VIP y luego a ' + cop(CONFIG.precioNormal) + '. Además, los pedidos pagados salen en el primer despacho.'],
    ['¿Cuándo me llega?', 'Despachamos desde el 15 de enero, en el orden en que se pagaron los pedidos. El tiempo de entrega depende de la transportadora y de su municipio.'],
    ['¿Cuánto cuesta el envío?', 'Hoy solo paga la bolsa. El envío cuesta entre $10.000 y $18.000 según su municipio y lo paga usted al recibir, directo a la transportadora. Si lleva 2 o 3 bolsas, paga un solo envío. Al despachar le enviamos la guía.'],
    ['¿Cómo pago?', 'En línea con Wompi al tocar Pagar: tarjeta, PSE o Nequi. Su bolsa queda separada en cuanto se aprueba el pago. El envío no se paga aquí: lo paga al recibir.'],
    ['¿Es seguro pagar aquí?', 'Sí. El pago lo procesa Wompi, la pasarela de pagos de Bancolombia, dentro del checkout de Shopify. Toro Verde no ve los datos de su tarjeta ni de su cuenta. Apenas se aprueba, le llega la confirmación del pedido a su correo.'],
    ['¿Puedo pagar contra entrega?', 'La bolsa no. Se paga por anticipado para asegurar su cupo del primer lote. Lo único que paga al recibir es el envío.'],
    ['¿Qué tan grande es la bolsa?', 'Es una bolsa de 250 g que mide 13 × 22 cm, más o menos el largo de una mano. Trae el cebo granulado listo para aplicar.'],
    ['¿Qué pasa si se acaba el primer lote?', 'El lote es de ' + CONFIG.lote.toLocaleString('es-CO') + ' bolsas. Cuando se vendan, la preventa se cierra y el precio sube.'],
    ['¿Por qué no se mete dentro del hueco?', 'Porque la colonia saca todo lo que entra a la fuerza. Funciona cuando las obreras lo recogen del camino y lo llevan adentro.'],
    ['¿Sirve para cualquier hormiga?', 'Está hecho para la hormiga arriera o cortadora de hojas (Atta cephalotes, Atta sexdens y Acromyrmex).'],
    ['¿Es seguro con mis animales y mis hijos?', 'Es categoría toxicológica IV. Como todo producto para plagas, se guarda lejos de niños y animales y se aplica solo en el suelo, en los caminos de la hormiga.']
  ].map(function (q) { return '<details><summary>' + q[0] + ico('plus') + '</summary><p>' + q[1] + '</p></details>'; }).join('');

  var safe = [
    'Manténgase fuera del alcance de los niños, personas con discapacidad y animales domésticos.',
    'Durante la aplicación use guantes, botas de caucho y ropa de manga larga. No coma, beba ni fume mientras lo manipula.',
    'Aplíquelo solo en el suelo, junto a los caminos de las hormigas. Nunca sobre flores ni copas de árboles en floración, para proteger a las abejas.',
    'No contamine ríos, quebradas ni canales de riego con el producto o con el lavado de utensilios.',
    'Guárdelo en su empaque original, cerrado, en lugar fresco, seco y bajo techo, lejos de alimentos, medicinas y agua de consumo.'
  ].map(function (t) { return '<li>' + ico('check') + '<span>' + t + '</span></li>'; }).join('');

  var colony = '<svg viewBox="0 0 1200 520" role="img" aria-label="Corte de un hormiguero: las obreras cargan el cebo desde el camino hasta la cámara del hongo y la reina"><defs>' +
    '<path id="t1" d="M140 84 C 260 84 330 84 420 84 C 470 84 480 140 470 200 C 455 280 380 300 330 360"/>' +
    '<path id="t2" d="M140 84 C 260 84 330 84 420 84 C 470 84 480 140 470 200 C 470 260 600 270 700 260 C 780 252 800 330 820 400"/>' +
    '<g id="ant"><ellipse cx="-9" cy="0" rx="7" ry="5" fill="#1a0d06"/><ellipse cx="2" cy="0" rx="4" ry="3.4" fill="#1a0d06"/><ellipse cx="10" cy="0" rx="4.6" ry="4" fill="#1a0d06"/><path d="M-4 0l-4 8M-4 0l-4-8M2 0l0 9M2 0l0-9M6 0l5 8M6 0l5-8" stroke="#1a0d06" stroke-width="1.6"/><rect x="12" y="-12" width="9" height="7" rx="2" fill="#c8f31d"/></g></defs>' +
    '<rect width="1200" height="84" fill="#1f4a2a"/><path d="M430 84 q40-38 80 0z" fill="#6b4529"/><ellipse cx="470" cy="86" rx="12" ry="5" fill="#120c07"/>' +
    '<text x="40" y="44" class="tl">1. El cebo, al lado del camino</text>' +
    '<g fill="#c8f31d"><rect x="150" y="70" width="10" height="7" rx="2"/><rect x="172" y="66" width="9" height="7" rx="2"/><rect x="196" y="71" width="10" height="7" rx="2"/><rect x="220" y="67" width="9" height="7" rx="2"/></g>' +
    '<path d="M470 90 C 480 140 470 200 470 200 C 455 280 380 300 330 360 M470 200 C 470 260 600 270 700 260 C 780 252 800 330 820 400 M700 260 C 820 250 950 240 1010 200" stroke="#1a0f07" stroke-width="22" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="300" cy="390" rx="120" ry="62" fill="#1a0f07"/><g class="glow"><ellipse cx="300" cy="396" rx="92" ry="40" fill="#c8f31d" opacity=".22"/></g>' +
    '<g fill="#d9cfb4" opacity=".9"><circle cx="250" cy="400" r="14"/><circle cx="276" cy="392" r="16"/><circle cx="306" cy="398" r="17"/><circle cx="336" cy="392" r="15"/><circle cx="356" cy="404" r="12"/><circle cx="290" cy="414" r="12"/><circle cx="322" cy="414" r="12"/></g>' +
    '<text x="190" y="486">Cámara del hongo</text>' +
    '<ellipse cx="840" cy="430" rx="110" ry="56" fill="#1a0f07"/><g class="glow" style="animation-delay:1.2s"><ellipse cx="840" cy="436" rx="80" ry="34" fill="#c8f31d" opacity=".22"/></g>' +
    '<g transform="translate(840 436)"><ellipse cx="-22" cy="0" rx="22" ry="13" fill="#3b1f0f"/><ellipse cx="6" cy="0" rx="9" ry="8" fill="#2a160a"/><ellipse cx="22" cy="0" rx="9" ry="8" fill="#2a160a"/></g>' +
    '<text x="790" y="510">La reina</text>' +
    '<ellipse cx="1030" cy="190" rx="70" ry="38" fill="#1a0f07"/><text x="950" y="258">Crías</text>' +
    '<text x="520" y="334" class="tl">2. Lo reparten adentro</text>' +
    '<use href="#ant"><animateMotion dur="9s" repeatCount="indefinite" rotate="auto"><mpath href="#t1"/></animateMotion></use>' +
    '<use href="#ant"><animateMotion dur="9s" begin="3s" repeatCount="indefinite" rotate="auto"><mpath href="#t1"/></animateMotion></use>' +
    '<use href="#ant"><animateMotion dur="11s" begin="1.5s" repeatCount="indefinite" rotate="auto"><mpath href="#t2"/></animateMotion></use>' +
    '<use href="#ant"><animateMotion dur="11s" begin="6s" repeatCount="indefinite" rotate="auto"><mpath href="#t2"/></animateMotion></use>' +
    '</svg>';

  root.innerHTML = sprite +
  '<div class="tick" aria-hidden="true"><div>' + tick + tick + '</div></div>' +

  /* HERO */
  '<section class="hero" id="inicio"><div class="bg">' + pic('lanzamiento', 'Bolsa de ARRIERXTRA de 250 g sobre un tronco en una finca al atardecer, junto a unos guantes y un pocillo', 1024, 1536, true, '(min-width: 900px) 55vw, 100vw') + '</div>' +
    '<div class="w"><div>' +
      '<span class="chip"><i></i>Preventa exclusiva · primer lote</span>' +
      '<h1>La arriera se lo lleva. La colonia entera cae.</h1>' +
      '<p class="sub">ARRIERXTRA es un cebo granulado de Toro Verde. Usted lo pone al lado del camino y las mismas hormigas lo cargan hasta la reina.</p>' +
      '<div class="price"><span class="now">' + cop(base.precio) + '</span><span class="meta"><span style="display:block;font:500 12px var(--m);color:var(--lichen)">Precio normal 1 bolsa</span><s>' + cop(CONFIG.precioNormal) + '</s><span class="off">-' + off + '%</span></span></div>' +
      '<p style="order:3;width:100%;margin:10px 0 0;font-size:15px;color:var(--lichen)">' + ico('truck') + ' <b style="color:#fff">Envío no incluido:</b> entre $10.000 y $18.000 según su municipio. Lo paga al recibir, a la transportadora.</p>' +
      cd('El precio de preventa se acaba en') +
      '<div class="acts"><a class="btn" href="' + buy(base) + '">Pagar hoy ' + cop(base.precio) + ico('arrow') + '</a><a class="btn ghost" href="#lista-vip">Unirse a la lista VIP</a></div>' + payRow(4) +
      '<div class="trust"><span>' + ico('card') + 'Bolsa: pago anticipado</span><span>' + ico('truck') + 'Envío: paga al recibir</span><span>' + ico('truck') + 'Despacho desde el 15 de enero</span><span>' + ico('ruler') + 'Bolsa de 250 g · 13 × 22 cm</span></div>' +
    '</div></div></section>' +

  /* CONFIANZA */
  '<section class="trustbar" style="padding:26px 0 6px"><div class="w"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px">' +
    [['lock', 'Pago seguro', 'Con Wompi, la pasarela de Bancolombia. Toro Verde no ve los datos de su tarjeta.'],
     ['check', 'Confirmación al instante', 'Apenas paga, le llega el pedido a su correo.'],
     ['truck', 'Despacho desde el 15 de enero', 'En el orden en que se pagaron los pedidos. Le enviamos la guía.'],
     ['card', 'Envío al recibir', 'Entre $10.000 y $18.000 según su municipio, pagado a la transportadora.']
    ].map(function (t) { return '<div style="display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:start;padding:14px;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.02)">' + ico(t[0]) + '<b style="font-size:15px;line-height:1.25">' + t[1] + '</b><span style="grid-column:2;font-size:13.5px;line-height:1.4;color:var(--lichen)">' + t[2] + '</span></div>'; }).join('') +
  '</div></div></section>' +

  /* DOLOR */
  '<section class="pain"><div class="w stack">' +
    '<figure class="photo clip">' + pic('dano', 'Palo de naranja pelado por la hormiga arriera, con el montículo de tierra al pie', 1024, 1536) + '<figcaption>Así amanece un palo después de una noche de arriera</figcaption></figure>' +
    '<div data-r><h2>Le deja el palo pelado en una noche. Y a la noche siguiente vuelve.</h2>' +
      '<p class="sub" style="margin-top:16px">La arriera no se come la hoja: la corta para alimentar un hongo que cultiva bajo tierra. Usted mata cien en el camino y el nido sigue igual, porque la reina está metros abajo sacando obreras nuevas.</p>' +
      '<div class="signs" style="margin-top:22px">' +
        '<div class="sign">' + ico('leaf') + '<div><b>Naranjos, café y pasto pelados</b><span>El trabajo de meses se va en una noche.</span></div></div>' +
        '<div class="sign">' + ico('mound') + '<div><b>Montículos de tierra suelta que crecen</b><span>Bocas nuevas y caminos limpios entre la maleza.</span></div></div>' +
        '<div class="sign">' + ico('drain') + '<div><b>Gasolina, agua hirviendo y polvos que no llegan</b><span>La colonia abre otra salida unos metros más allá.</span></div></div>' +
      '</div></div></div></section>' +

  /* MECANISMO */
  '<section class="mech" id="como-funciona"><div class="w">' +
    '<div class="stack rev"><figure class="photo clip">' + pic('cargan', 'Hormigas arrieras cargando el cebo granulado hacia la boca del hormiguero', 1536, 1024) + '</figure>' +
    '<div data-r><h2>Ellas mismas lo llevan hasta la reina</h2><p class="sub" style="margin-top:14px">El granulado tiene un atrayente que la arriera recoge como si fuera comida. Actúa despacio a propósito: la obrera no da la alarma, lo mete al nido y lo reparte entre las demás.</p></div></div>' +
    '<div class="colony">' + colony + '</div>' +
    '<div class="rail" data-r>' +
      '<div class="step spot"><span class="n">Paso 1</span><b>La obrera lo encuentra</b><span>Lo huele al lado de su camino y lo recoge.</span></div>' +
      '<div class="step spot"><span class="n">Paso 2</span><b>Lo mete al nido</b><span>Como actúa despacio, entra completo.</span></div>' +
      '<div class="step spot"><span class="n">Paso 3</span><b>Lo comparte</b><span>Pasa de hormiga en hormiga y llega al hongo.</span></div>' +
      '<div class="step spot"><span class="n">Paso 4</span><b>Cae la colonia</b><span>Sin hongo y sin reina, el nido deja de sacar obreras.</span></div>' +
    '</div><p class="hint">' + ico('swipe') + 'Deslice para ver los 4 pasos</p></div></section>' +

  /* OFERTA */
  '<section class="offer" id="comprar"><div class="w">' +
    '<div class="head"><h2>Escoja cuántas bolsas</h2><p class="sub">Entre más lleva, menos paga por bolsa y paga un solo envío. Precio de preventa solo para el primer lote; desde el 15 de enero la bolsa vuelve a ' + cop(CONFIG.precioNormal) + '.</p></div>' +
    '<figure class="photo clip" style="max-width:1040px;margin:0 auto 18px;aspect-ratio:16/9">' + pic('mano', 'Mano de un campesino sosteniendo la bolsa de ARRIERXTRA de 13 × 22 cm', 1536, 1024, false, '(min-width: 1040px) 1040px, 100vw') + '<figcaption>Tamaño real: 250 g · 13 × 22 cm</figcaption></figure>' +
    '<div class="plans" data-r>' + plans + '</div>' +
    '<div style="display:flex;justify-content:center;margin:4px 0 18px">' + payRow() + '</div>' +
      '<div class="terms">' +
      '<div>' + ico('card') + '<span><b>Pago anticipado.</b> En línea con Wompi: Nequi, Bancolombia, PSE o tarjeta. La bolsa no se paga contra entrega.</span></div>' +
      '<div>' + ico('truck') + '<span><b>Envío al recibir.</b> Entre $10.000 y $18.000 según su municipio. Lo paga a la transportadora cuando le llega.</span></div>' +
      '<div>' + ico('lock') + '<span><b>Primer lote de ' + CONFIG.lote.toLocaleString('es-CO') + ' bolsas.</b> Cuando se acaben, se cierra la preventa.</span></div>' +
    '</div></div></section>' +

  /* CAMPESINO */
  '<section class="tierra"><div class="w stack">' +
    '<figure class="photo clip">' + pic('campesino', 'Campesino colombiano en su finca al atardecer con una bolsa de ARRIERXTRA en la mano', 1536, 1024) + '</figure>' +
    '<div data-r><p class="quote">Hecho para el que vive de la tierra.</p>' +
      '<p class="sub" style="margin-top:16px">Usted sabe lo que cuesta levantar un palo de naranja o un lote de café. Por eso ARRIERXTRA viene listo para usar: sin bomba, sin mezclar y sin cavar. Se pone en dos minutos, al atardecer, con guantes.</p>' +
      '<div class="facts"><div><b>250 g</b><span>bolsa de 13 × 22 cm</span></div><div><b>20–50 cm</b><span>del camino, nunca en el hueco</span></div><div><b>Atardecer</b><span>cuando la arriera sale</span></div><div><b>Tox. IV</b><span>categoría toxicológica</span></div></div>' +
    '</div></div></section>' +

  /* APLICACION */
  '<section class="how" id="aplicacion"><div class="w stack rev">' +
    '<figure class="photo clip">' + pic('aplicacion', 'Manos con guantes aplicando el cebo granulado en franja al lado del camino de la arriera', 1536, 1024) + '</figure>' +
    '<div><h2>Se aplica en dos minutos</h2><div class="rules" data-r>' +
      '<div class="rule">' + ico('sunset') + '<div><b>1. Al atardecer y con el suelo seco</b><span>Es cuando la arriera sale a buscar comida. No lo aplique si va a llover.</span></div></div>' +
      '<div class="rule">' + ico('trail') + '<div><b>2. En franjas al lado del camino</b><span>A 20–50 cm de las bocas activas, con la dosis de la etiqueta.</span></div></div>' +
      '<div class="rule">' + ico('glove') + '<div><b>3. Siempre con guantes</b><span>El olor del sudor o de la gasolina hace que la colonia rechace el cebo.</span></div></div>' +
      '<div class="rule no">' + ico('nohole') + '<div><b>4. Nunca dentro del hueco</b><span>Si lo empuja adentro, lo sacan como basura. Deje que ellas lo carguen.</span></div></div>' +
    '</div></div></div></section>' +

  /* COMO FUNCIONA LA PREVENTA */
  '<section class="flow"><div class="w"><h2>Así funciona la preventa</h2>' +
    '<div class="tline" id="tl">' +
      '<div><span class="when">Hoy</span><b>Paga su pedido</b><span>Con pago anticipado, a precio de preventa.</span></div>' +
      '<div><span class="when">Después del pago</span><b>Le confirmamos</b><span>Recibe la confirmación de su pedido.</span></div>' +
      '<div><span class="when">Desde el 15 de enero</span><b>Despachamos</b><span>En el orden en que se pagaron los pedidos.</span></div>' +
      '<div><span class="when">Días después</span><b>Llega a su finca</b><span>Según la transportadora y su municipio.</span></div>' +
    '</div></div></section>' +

  /* LOTE + DOS CAMINOS */
  '<section class="choose"><div class="w">' +
    '<div data-r><h2>Dos formas de tenerla antes que nadie</h2><p class="sub" style="margin-top:12px">Solo hay ' + CONFIG.lote.toLocaleString('es-CO') + ' bolsas en el primer lote. Escoja cómo quiere asegurar la suya.</p></div>' +
    '<div class="paths" data-r>' +
      '<div class="path main spot"><span class="tag">Preventa · paga hoy</span><h3>Precio más bajo y primer despacho</h3><span class="p">' + cop(base.precio) + '</span>' +
        '<ul><li>' + ico('check') + 'Paga hoy y su bolsa queda separada del primer lote.</li><li>' + ico('check') + 'Sale en el primer despacho, desde el 15 de enero.</li><li>' + ico('check') + 'Ahorra ' + cop(CONFIG.precioNormal - base.precio) + ' frente al precio normal de ' + cop(CONFIG.precioNormal) + '.</li><li>' + ico('check') + 'El envío ($10.000 a $18.000) lo paga al recibir, a la transportadora.</li></ul>' +
        '<a class="btn full" href="' + buy(base) + '">Pagar ' + cop(base.precio) + ' ahora' + ico('arrow') + '</a><a class="lnk" href="#comprar" style="justify-self:center">Ver ofertas x2 y x3</a></div>' +
      '<div class="path vip spot" id="vip"><span class="tag">Lista VIP · gratis</span><h3>Aparta sin pagar y compra el día del lanzamiento</h3><span class="p">' + cop(CONFIG.precioVip) + '</span>' +
        '<ul><li>' + ico('check') + 'No paga nada hoy.</li><li>' + ico('check') + 'El 15 de enero le escribimos por WhatsApp con su precio VIP.</li><li>' + ico('check') + 'Compra si todavía quedan bolsas del lote.</li></ul>' +
        '<a class="btn ghost full" href="#lista-vip">Unirse a la lista VIP' + ico('arrow') + '</a></div>' +
    '</div></div></section>' +

  /* LISTA VIP */
  '<section class="vip-s" id="lista-vip"><div class="w stack">' +
    '<figure class="photo clip">' + pic('campesina', 'Campesina colombiana en su cultivo de naranjos con una bolsa de ARRIERXTRA en la mano', 1024, 1536) + '</figure>' +
    '<div><span class="chip"><i></i>Lista VIP · gratis</span><h2 style="margin-top:14px">¿Todavía no quiere pagar? Aparte su cupo VIP.</h2>' +
    '<p class="sub" style="margin-top:12px">Déjenos su nombre y su WhatsApp. El 15 de enero le escribimos primero, con la bolsa a ' + cop(CONFIG.precioVip) + ' en vez de ' + cop(CONFIG.precioNormal) + ', mientras queden bolsas del lote.</p>' +
    '<form class="vipf" id="vipForm" novalidate>' +
      '<label>Nombre completo<input name="nombre" autocomplete="name" placeholder="Ej. Carlos Gómez" required></label>' +
      '<label>WhatsApp<input name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel" placeholder="Ej. 300 123 4567" required></label>' +
      '<label>Municipio<input name="municipio" autocomplete="address-level2" placeholder="Ej. Rionegro, Antioquia" required></label>' +
      '<label class="chk"><input type="checkbox" name="ok" required><span>Acepto que Toro Verde me escriba por WhatsApp sobre ARRIERXTRA y use mis datos solo para eso.</span></label>' +
      '<p class="err" role="alert"></p>' +
      '<button class="btn full" type="submit">Unirse a la lista VIP' + ico('arrow') + '</button>' +
      '<div class="done" aria-live="polite"><span class="ok">' + ico('check') + '</span><h3 class="doneT">Su cupo está casi listo</h3>' +
        '<p class="sub doneP"></p><a class="btn full grpBtn wagrp" target="_blank" rel="noopener" hidden>' + ico('wa') + 'Unirme al grupo VIP de WhatsApp</a>' +
        '<a class="btn full waBtn" target="_blank" rel="noopener">Confirmar mi cupo por WhatsApp' + ico('wa') + '</a></div>' +
    '</form></div></div></section>' +

  /* FAQ */
  '<section class="faq" id="preguntas"><div class="w faqg"><div><h2>Preguntas frecuentes</h2></div><div>' + faq + '</div></div></section>' +

  /* SEGURIDAD */
  '<section class="safe" id="precauciones"><div class="w"><h2>Uso responsable</h2><span class="bandg">Categoría toxicológica IV · Precaución</span><ul>' + safe + '</ul></div></section>' +

  /* FINAL */
  '<section class="final"><div class="bg">' + pic('finca', 'Finca cafetera y de naranjos sana al amanecer en las montañas de Colombia', 1536, 1024, false, '100vw') + '</div>' +
    '<div class="w"><h2>El 15 de enero la arriera sigue cortando. Usted ya va a tener con qué.</h2>' + cd('') +
    '<a class="btn" href="' + buy(base) + '">Pagar ' + cop(base.precio) + ' ahora' + ico('arrow') + '</a>' +
    '<a class="wa lnk" href="#lista-vip" style="justify-content:center;display:flex;margin-top:16px">O únase gratis a la lista VIP</a></div></section>' +

  '<div class="sticky" id="axSticky"><div><s>' + cop(CONFIG.precioNormal) + '</s><b>' + cop(base.precio) + '</b><small style="display:block;font:500 11px var(--m);color:var(--lichen);margin-top:3px">+ envío al recibir</small></div><a class="btn" href="' + buy(base) + '">Pagar ' + cop(base.precio) + '</a></div>';

  root.classList.add('js');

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
    var name = f.nombre.value.trim(), city = f.municipio.value.trim();
    var phone = f.whatsapp.value.replace(/[^0-9]/g, '');
    if (phone.length === 12 && phone.indexOf('57') === 0) phone = phone.slice(2);
    var err = !name ? 'Escriba su nombre.' : !/^3[0-9]{9}$/.test(phone) ? 'Escriba un celular colombiano de 10 dígitos que empiece por 3.' : !city ? 'Escriba su municipio.' : !f.ok.checked ? 'Marque la autorización para poder escribirle.' : '';
    vf.querySelector('.err').textContent = err;
    if (err) { if (vf.animate && !reduced) vf.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
    var lead = { nombre: name, whatsapp: phone, municipio: city, lista: 'VIP ARRIERXTRA', fecha: new Date().toISOString(), origen: location.href };
    try { var l = JSON.parse(localStorage.getItem('arrierxtra_vip') || '[]'); l.push(lead); localStorage.setItem('arrierxtra_vip', JSON.stringify(l)); } catch (_) {}
    if (CONFIG.endpoint) { try { fetch(CONFIG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(lead) }); } catch (_) {} }
    try { window.fbq && fbq('track', 'Lead', { content_name: 'ARRIERXTRA lista VIP' }); window.gtag && gtag('event', 'generate_lead'); } catch (_) {}
    var first = name.split(' ')[0];
    var msg = 'Hola Toro Verde, quiero confirmar mi cupo en la lista VIP de ARRIERXTRA.\nNombre: ' + name + '\nWhatsApp: ' + phone + '\nMunicipio: ' + city;
    vf.querySelector('.waBtn').href = wa(msg);
    vf.querySelector('.doneP').textContent = first + ', toque el botón para enviarnos su confirmación por WhatsApp. Con ese mensaje queda su cupo VIP a ' + cop(CONFIG.precioVip) + ' y el 15 de enero le escribimos al ' + phone + '.';
    var g = vf.querySelector('.grpBtn'), wb = vf.querySelector('.waBtn');
    if (CONFIG.grupoVip) { g.href = CONFIG.grupoVip; g.hidden = false; wb.classList.add('ghost'); vf.querySelector('.doneT').textContent = '¡Bienvenido a la lista VIP!'; vf.querySelector('.doneP').textContent = first + ', entre al grupo VIP de WhatsApp: ahí avisamos primero el 15 de enero con su precio de ' + cop(CONFIG.precioVip) + '.'; }
    vf.classList.add('sent');
    vf.querySelector('.done').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });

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
