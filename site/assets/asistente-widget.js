/* gionexa · Widget v2
 * <script src=".../static/widget.js" data-api="https://TU-USUARIO.pythonanywhere.com" data-empresa="slug" defer></script>
 * Opcionales: data-title, data-color (si se omiten se toman del panel), data-demo="true" (muestra aviso de demostración)
 */
(function () {
  var s = document.currentScript || document.querySelector('script[data-empresa]');
  if (!s) return;
  var API = (s.getAttribute('data-api') || '').replace(/\/$/, '');
  var EMP = s.getAttribute('data-empresa') || '';
  var TITLE = s.getAttribute('data-title') || 'Asistente virtual';
  var COLOR = s.getAttribute('data-color') || '#0D9488';
  var DEMO = s.getAttribute('data-demo') === 'true';
  var AVATAR = s.getAttribute('data-avatar') || ''; /* opcional: URL de una imagen de la mascota/asistente */
  if (!/^(https:\/\/|\/|[\w.-]+\/)[^\s"'<>]*$/i.test(AVATAR)) AVATAR = '';
  var SALUDO = '', POLITICA = /^https:\/\//.test(s.getAttribute('data-politica') || '') ? s.getAttribute('data-politica') : ''; /* Ajuste Autocentro: política fija desde la página */
  if (!API || !EMP) return;

  /* ---- almacenamiento seguro (puede fallar en modo privado) ---- */
  var mem = {};
  function get(k) { try { return sessionStorage.getItem(k) || mem[k] || null; } catch (e) { return mem[k] || null; } }
  function set(k, v) { mem[k] = v; try { sessionStorage.setItem(k, v); } catch (e) {} }
  function nuevaSesion() {
    var a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return 's' + Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  var SES = get('traccion-ses-' + EMP) || nuevaSesion(); set('traccion-ses-' + EMP, SES);
  var CONSENT = get('traccion-ok-' + EMP) === '1';

  /* ---- utilidades ---- */
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function md(t) {
    var h = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
    var lineas = h.split('\n'), out = [], lista = false;
    lineas.forEach(function (l) {
      var m = l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
      if (m) { if (!lista) { out.push('<ul>'); lista = true; } out.push('<li>' + m[1] + '</li>'); }
      else { if (lista) { out.push('</ul>'); lista = false; } out.push(l.trim() === '' ? '<br>' : l + '<br>'); }
    });
    if (lista) out.push('</ul>');
    return out.join('').replace(/(<br>)+$/, '');
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---- estilos ---- */
  var css = document.createElement('style');
  css.textContent =
    '#traccion-btn{position:fixed;right:20px;bottom:20px;height:56px;min-width:56px;padding:0 20px 0 8px;border-radius:28px;border:0;cursor:pointer;display:flex;align-items:center;gap:10px;color:var(--tt);font:600 15px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.22),0 1px 3px rgba(0,0,0,.18);z-index:2147483000;background:var(--tc);transition:transform .15s ease,box-shadow .15s ease,padding .2s ease}' +
    '#traccion-btn:hover{transform:translateY(-2px);box-shadow:0 12px 28px rgba(0,0,0,.26),0 1px 3px rgba(0,0,0,.18)}' +
    '#traccion-btn:active{transform:translateY(0)}' +
    '.traccion-av{position:relative;width:40px;height:40px;border-radius:50%;background:var(--tt);display:grid;place-items:center;flex:none}' +
    '.traccion-av svg{width:26px;height:26px;display:block}' +
    '.traccion-av.foto{width:46px;height:46px;background:#fff;overflow:hidden}.traccion-av.foto img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.traccion-head .traccion-quien{display:flex;align-items:center;gap:10px;min-width:0}.traccion-head .traccion-foto{width:36px;height:36px;border-radius:50%;background:#fff;object-fit:cover;flex:none}' +
    '.traccion-on{position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;background:#22c55e;border:2px solid var(--tc)}' +
    '.traccion-on::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #22c55e;opacity:0;animation:traccion-pulso 2.4s ease-out 1.2s 3}' +
    '@keyframes traccion-pulso{0%{opacity:.7;transform:scale(.6)}100%{opacity:0;transform:scale(1.5)}}' +
    '#traccion-btn .traccion-x{display:none;width:22px;height:22px}' +
    '#traccion-btn.abierto{padding:0;width:56px;justify-content:center}' +
    '#traccion-btn.abierto .traccion-av,#traccion-btn.abierto .traccion-lab{display:none}#traccion-btn.abierto .traccion-x{display:block}' +
    '#traccion-btn.circulo{padding:0;width:56px;justify-content:center}#traccion-btn.circulo .traccion-lab{display:none}' +
    '.traccion-globo{position:fixed;right:20px;bottom:88px;max-width:240px;background:#fff;color:#1f2937;border-radius:14px 14px 4px 14px;padding:12px 34px 12px 14px;font:14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.2);z-index:2147482999;cursor:pointer;animation:traccion-entra .35s ease-out}' +
    '.traccion-globo button{position:absolute;top:4px;right:6px;border:0;background:transparent;color:#64748b;font-size:18px;line-height:1;cursor:pointer;padding:4px}' +
    '@keyframes traccion-entra{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '@media(prefers-reduced-motion:reduce){#traccion-btn,.traccion-on::after,.traccion-globo{animation:none!important;transition:none!important}}' +
    '#traccion-btn:focus-visible,#traccion-send:focus-visible,#traccion-input-text:focus-visible{outline:3px solid #111;outline-offset:2px}' +
    '#traccion-chat-box{position:fixed;right:20px;bottom:92px;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden;z-index:2147483000;font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1f2937}' +
    '#traccion-chat-box.open{display:flex}' +
    '.traccion-head{background:var(--tc);color:var(--tt);padding:12px 14px;display:flex;align-items:center;justify-content:space-between;font-weight:600}' +
    '.traccion-head button{background:transparent;border:0;color:inherit;font-size:22px;cursor:pointer;line-height:1}' +
    '.traccion-demo{background:#fef3c7;color:#92400e;font-size:11px;text-align:center;padding:3px 6px}' +
    '.traccion-msgs{flex:1;overflow-y:auto;padding:12px;background:#f8fafc}' +
    '.traccion-m{max-width:86%;padding:9px 12px;border-radius:14px;margin:0 0 8px;word-wrap:break-word;overflow-wrap:anywhere}' +
    '.traccion-m ul{margin:4px 0 4px 18px;padding:0}.traccion-m.bot{background:#fff;border:1px solid #e5e7eb;border-bottom-left-radius:4px}' +
    '.traccion-m.user{background:var(--tc);color:var(--tt);margin-left:auto;border-bottom-right-radius:4px}' +
    '.traccion-m.err{background:#fef2f2;border:1px solid #fecaca;color:#991b1b}' +
    '.traccion-foot{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e7eb;background:#fff}' +
    '#traccion-input-text{flex:1;border:1px solid #cbd5e1;border-radius:18px;padding:9px 14px;font:inherit;min-width:0;resize:none;overflow-y:auto;line-height:1.35;max-height:120px}' +
    '.traccion-foot{align-items:flex-end}#traccion-send{min-height:38px}.traccion-m.user{white-space:pre-wrap}' +
    '#traccion-send{border:0;border-radius:20px;padding:0 16px;color:var(--tt);background:var(--tc);cursor:pointer;font-weight:600}' +
    '#traccion-send:disabled{opacity:.5;cursor:default}' +
    '.traccion-consent{padding:16px;background:#fff;flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;font-size:13px}' +
    '.traccion-consent label{display:flex!important;gap:8px;align-items:flex-start;cursor:pointer;font:400 13px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif!important;margin:0!important;color:#1f2937!important}.traccion-consent a{color:var(--tc)}' +
    '#traccion-chat-box .traccion-consent input[type=checkbox]{width:18px!important;height:18px!important;min-height:0!important;padding:0!important;margin:1px 0 0!important;flex:none;border-radius:4px;accent-color:var(--tc);box-shadow:none}' +
    '#traccion-chat-box #traccion-input-text{width:auto!important;min-height:0!important;box-sizing:border-box}' +
    '.traccion-consent button{border:0;border-radius:10px;padding:10px;color:var(--tt);background:var(--tc);font-weight:600;cursor:pointer}' +
    '.traccion-consent button:disabled{opacity:.45;cursor:default}' +
    '.traccion-typing{color:#64748b;font-style:italic}' +
    '@media(max-width:480px){#traccion-chat-box{right:8px;bottom:84px;width:calc(100vw - 16px)}#traccion-btn:not(.abierto){padding:0;width:56px;justify-content:center}#traccion-btn:not(.abierto) .traccion-lab{display:none}.traccion-globo{right:12px}}';
  document.head.appendChild(css);

  /* ---- interfaz ---- */
  var ETIQUETA = s.getAttribute('data-etiqueta') || 'Pregunte al asistente';
  var FORMA = s.getAttribute('data-boton') === 'circulo' ? 'circulo' : 'pildora';
  var btn = el('button'); btn.id = 'traccion-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Abrir chat con el asistente virtual'); btn.setAttribute('aria-expanded', 'false');
  if (FORMA === 'circulo') btn.classList.add('circulo');
  /* contenido fijo y propio (sin datos externos): cara amable + etiqueta + icono de cerrar */
  btn.innerHTML = '<span class="traccion-av"><svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="9" cy="10.5" r="2.1" fill="var(--tc)"/><circle cx="17" cy="10.5" r="2.1" fill="var(--tc)"/><path d="M7.5 15.2c1.4 2.6 3.3 3.8 5.5 3.8s4.1-1.2 5.5-3.8" fill="none" stroke="var(--tc)" stroke-width="2.2" stroke-linecap="round"/></svg><i class="traccion-on" aria-hidden="true"></i></span>' +
    '<span class="traccion-lab"></span>' +
    '<svg class="traccion-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  btn.querySelector('.traccion-lab').textContent = ETIQUETA;
  if (AVATAR) { /* la imagen se asigna por DOM (no por innerHTML) y si falla se conserva la carita */
    var avb = btn.querySelector('.traccion-av'), imgb = new Image(); imgb.alt = '';
    imgb.onload = function () { var c = avb.querySelector('svg'); if (c) c.style.display = 'none'; avb.classList.add('foto'); avb.insertBefore(imgb, avb.firstChild); };
    imgb.src = AVATAR;
  }
  var box = el('div'); box.id = 'traccion-chat-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat con asistente virtual');
  var head = el('div', 'traccion-head'); var ttl = el('span', null, TITLE);
  var close = el('button', null, '×'); close.type = 'button'; close.setAttribute('aria-label', 'Cerrar chat');
  var quien = el('div', 'traccion-quien');
  if (AVATAR) { var imgh = new Image(); imgh.alt = ''; imgh.className = 'traccion-foto'; imgh.onload = function () { quien.insertBefore(imgh, quien.firstChild); }; imgh.src = AVATAR; }
  quien.appendChild(ttl); head.appendChild(quien); head.appendChild(close); box.appendChild(head);
  if (DEMO) box.appendChild(el('div', 'traccion-demo', 'Versión de demostración · no es el canal oficial'));
  var msgs = el('div', 'traccion-msgs'); msgs.setAttribute('aria-live', 'polite');
  var foot = el('div', 'traccion-foot');
  var inp = el('textarea'); inp.id = 'traccion-input-text'; inp.rows = 1; inp.maxLength = 600; inp.placeholder = 'Escriba su mensaje…'; inp.setAttribute('aria-label', 'Mensaje');
  var send = el('button', null, 'Enviar'); send.id = 'traccion-send'; send.type = 'button';
  foot.appendChild(inp); foot.appendChild(send);
  var consent = el('div', 'traccion-consent');
  box.appendChild(msgs); box.appendChild(foot); box.appendChild(consent);
  var globo = null, tinte = null;
  document.body.appendChild(btn); document.body.appendChild(box);

  function textoSobre(hex) { /* blanco u oscuro según la luminosidad del color de marca */
    var r = parseInt(hex.substr(1, 2), 16) / 255, g = parseInt(hex.substr(3, 2), 16) / 255, b = parseInt(hex.substr(5, 2), 16) / 255;
    function l(v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    var L = 0.2126 * l(r) + 0.7152 * l(g) + 0.0722 * l(b);
    return L > 0.4 ? '#1f2937' : '#ffffff';
  }
  function aplicarColor(c) {
    if (!/^#[0-9a-fA-F]{6}$/.test(c)) return;
    tinte = { c: c, t: textoSobre(c) };
    [btn, box, globo].forEach(function (n) { if (n) { n.style.setProperty('--tc', tinte.c); n.style.setProperty('--tt', tinte.t); } });
  }
  aplicarColor(COLOR);
  consent.style.display = 'none';

  function burbuja(texto, clase) {
    var m = el('div', 'traccion-m ' + clase);
    if (clase === 'bot') m.innerHTML = md(texto); else m.textContent = texto;
    msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight; return m;
  }

  function mostrarConsentimiento() {
    msgs.style.display = foot.style.display = 'none'; consent.style.display = 'flex'; consent.innerHTML = '';
    var p = el('div'); p.appendChild(el('strong', null, 'Antes de empezar'));
    p.appendChild(document.createElement('br'));
    p.appendChild(document.createTextNode('Este chat usa inteligencia artificial y puede equivocarse: confirme los datos importantes con un asesor. Si comparte su nombre y celular, los usaremos solo para contactarlo sobre su consulta.'));
    var lab = el('label'); var cb = el('input'); cb.type = 'checkbox';
    lab.appendChild(cb);
    var sp = el('span'); sp.appendChild(document.createTextNode('Autorizo el tratamiento de mis datos personales según la '));
    if (POLITICA) { var a = el('a', null, 'política de tratamiento de datos'); a.href = POLITICA; a.target = '_blank'; a.rel = 'noopener'; sp.appendChild(a); }
    else sp.appendChild(document.createTextNode('política de tratamiento de datos de la empresa'));
    sp.appendChild(document.createTextNode(' (Ley 1581 de 2012).')); lab.appendChild(sp);
    var go = el('button', null, 'Comenzar chat'); go.type = 'button'; go.disabled = true;
    cb.addEventListener('change', function () { go.disabled = !cb.checked; });
    go.addEventListener('click', function () { CONSENT = true; set('traccion-ok-' + EMP, '1'); iniciarChat(); });
    consent.appendChild(p); consent.appendChild(lab); consent.appendChild(go);
  }

  function iniciarChat() {
    consent.style.display = 'none'; msgs.style.display = 'block'; foot.style.display = 'flex';
    if (!msgs.childNodes.length) burbuja(SALUDO || 'Hola, ¿en qué puedo ayudarle?', 'bot');
    setTimeout(function () { inp.focus(); }, 50);
  }

  function sync() {
    var o = box.classList.contains('open');
    btn.classList.toggle('abierto', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    btn.setAttribute('aria-label', o ? 'Cerrar chat' : 'Abrir chat con el asistente virtual');
    if (o) quitarGlobo();
  }
  function abrir() {
    box.classList.add('open'); sync();
    if (CONSENT) iniciarChat(); else mostrarConsentimiento();
  }
  function cerrar() { box.classList.remove('open'); sync(); }
  btn.addEventListener('click', function () { box.classList.contains('open') ? cerrar() : abrir(); });
  close.addEventListener('click', function () { cerrar(); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) cerrar(); });

  /* Globo de invitación: una sola vez por visita, a los 6 s, si nadie abrió el chat */
  var INVITACION = s.getAttribute('data-invitacion') || '¿Tiene dudas? Escríbame aquí.';
  function quitarGlobo() { if (globo) { globo.remove(); globo = null; } set('traccion-inv-' + EMP, '1'); }
  setTimeout(function () {
    if (get('traccion-inv-' + EMP) === '1' || box.classList.contains('open') || INVITACION === 'no') return;
    globo = el('div', 'traccion-globo'); globo.setAttribute('role', 'status');
    globo.appendChild(el('span', null, INVITACION));
    var x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar invitación');
    x.addEventListener('click', function (e) { e.stopPropagation(); quitarGlobo(); });
    globo.appendChild(x); globo.addEventListener('click', function () { abrir(); });
    if (tinte) globo.style.setProperty('--tc', tinte.c);
    document.body.appendChild(globo);
  }, 6000);
  window.abrirChatAsistente = function () { abrir(); };

  var ocupado = false;
  function enviar() {
    var t = inp.value.trim();
    if (!t || ocupado) return;
    ocupado = true; send.disabled = true; inp.value = ''; ajustarAlto();
    burbuja(t, 'user');
    var esp = burbuja('Escribiendo…', 'bot'); esp.classList.add('traccion-typing');
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    fetch(API + '/api/chat?empresa=' + encodeURIComponent(EMP), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ pregunta: t, sesion: SES, consentimiento: CONSENT })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        esp.remove();
        if (x.j && x.j.respuesta) burbuja(x.j.respuesta, 'bot');
        else burbuja((x.j && x.j.error) || 'No pude responder en este momento. Intente de nuevo.', 'err');
      })
      .catch(function () { esp.remove(); burbuja('No hay conexión con el asistente. Revise su internet e inténtelo de nuevo.', 'err'); })
      .then(function () { clearTimeout(to); ocupado = false; send.disabled = false; inp.focus(); });
  }
  send.addEventListener('click', enviar);
  /* Ajuste Autocentro: varios renglones como WhatsApp. En computador Enter envía y Shift+Enter hace salto de línea;
     en celular Enter hace salto de línea y se envía con el botón. */
  var TACTIL = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  function ajustarAlto() { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 120) + 'px'; }
  inp.addEventListener('input', ajustarAlto);
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !TACTIL && !e.isComposing) { e.preventDefault(); enviar(); } });

  /* ---- configuración pública (color, saludo, política) ---- */
  fetch(API + '/api/publico?empresa=' + encodeURIComponent(EMP)).then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
    if (!c) return;
    if (!s.getAttribute('data-color')) aplicarColor(c.color);
    if (!s.getAttribute('data-title') && c.nombre_agente) ttl.textContent = c.nombre_agente;
    SALUDO = c.saludo || ''; if (/^https:\/\//.test(c.url_politica || '')) POLITICA = c.url_politica;
    if (!consent.childNodes.length) return;
    if (!CONSENT && box.classList.contains('open')) mostrarConsentimiento();
  }).catch(function () {});
})();
