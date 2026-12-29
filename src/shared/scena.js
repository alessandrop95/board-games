/* ===== La scena: il movimento comune a tutti i tavoli =====
   I giochi ridisegnano le loro zone (giocatori, centro, istruzioni, mano) sostituendone il contenuto. Qui si osserva cosa è
   cambiato e lo si fa vedere, senza toccare le regole né il disegno di ogni gioco:
   - il turno passa: una luce vola dal giocatore di prima a quello di adesso; quando tocca a me si accende la sponda;
   - l'ultima mossa: una riga sotto i giocatori, presa dal diario della partita;
   - i punti cambiano: il numero fa un salto; le carte in mano scorrono al loro posto invece di saltare;
   - il centro cambia: i pezzi nuovi entrano uno dopo l'altro. All'inizio si apre il sipario con il manifesto.
   Solo transform, translate, scale e opacity, mai più di mezzo secondo, niente che giri all'infinito. Con «riduci
   movimento» o con il risparmio batteria (html.eco) resta tutto fermo.
   Un passo per fotogramma: prima si legge dove stanno le cose (una sola volta), poi si muove (poi()). Alternare letture e
   movimenti costringeva il telefono a ricalcolare la pagina più volte a ogni mossa. */
var Scena = (function () {
  var root = document.documentElement, FAM = root.getAttribute('data-fam') || '', EASE = 'cubic-bezier(.2,.9,.25,1)', SPRING = 'cubic-bezier(.3,1.5,.5,1)';
  var quiet = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function still() { return quiet.matches || root.classList.contains('eco') || document.hidden; }
  function play(n, frames, o) { if (!n || still() || !n.animate) return null; try { return n.animate(frames, o); } catch (e) { return null; } }
  var coda = [];
  function poi(f) { coda.push(f); }   // i movimenti partono tutti insieme, dopo le letture
  function muovi(n, frames, o) { poi(function () { play(n, frames, o); }); }
  function gv() { return document.getElementById('gv'); }
  function game() { return window.App && App.doc && App.doc.game; }

  /* grana dei manifesti: un quadratino di puntini disegnato una volta sola */
  (function () {
    try {
      var c = document.createElement('canvas'), n = 128, x, d, i; c.width = c.height = n; x = c.getContext('2d'); d = x.createImageData(n, n);
      for (i = 0; i < d.data.length; i += 4) { var v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v < .5 ? 0 : 255; d.data[i + 3] = Math.random() * 34; }
      x.putImageData(d, 0, 0); root.style.setProperty('--grana', 'url(' + c.toDataURL() + ')');
    } catch (e) {}
  })();

  /* ---------- il turno ---------- */
  var CHIP = '.gv-pl>.pl,.gv-opp>.opp,.gv-me>.mine,.gv-teams>.team,.gv-players>.pchip,.seat-t,.tseat,.tv-seat', ON = '.turn,.now,.on', AVA = '.pl-av,.pv,.av,.ava,.who';
  var lastOn = null, lastPt = null;
  function chips(g) { return Array.prototype.slice.call(g.querySelectorAll(CHIP)); }
  function whoIs(n) { return n.getAttribute('data-p') || n.getAttribute('data-uid') || n.getAttribute('aria-label') || (n.querySelector('b') || {}).textContent || ''; }
  function centre(n) { var r = (n.querySelector(AVA) || n).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  // sugli schermi stretti i giocatori stanno su una riga che scorre: quando il turno passa, chi è di turno viene portato in vista
  // (solo allora: se intanto scorro la riga per guardare un altro giocatore, resta dove l'ho messa)
  var visto = null;
  function attivo(g) { var a = null; chips(g).some(function (n) { if (n.matches(ON)) { a = n; return true; } return false; }); return a; }
  function inVista(a) {
    var k = a ? whoIs(a) : null, z = a && a.parentNode; if (k === visto) return; visto = k; if (!z || z.scrollWidth <= z.clientWidth + 4) return;
    var r = a.getBoundingClientRect(), q = z.getBoundingClientRect(), da = z.scrollLeft; if (r.left >= q.left - 1 && r.right <= q.right + 1) return;
    z.scrollLeft += r.left - q.left - (q.width - r.width) / 2; var d = z.scrollLeft - da;
    if (d) Array.prototype.forEach.call(z.children, function (n) { muovi(n, [{ translate: d + 'px 0' }, { translate: '0 0' }], { duration: 320, easing: EASE }); });
  }
  function turn(g) {
    var a = attivo(g); inVista(a);
    var k = a ? whoIs(a) : null; if (!a) { lastOn = null; return; }
    var to = centre(a); if (k === lastOn) { lastPt = to; return; }
    var from = lastPt; lastOn = k; lastPt = to;
    if (!from || still() || to.x < 0 || to.y < 0 || to.x > innerWidth || Math.hypot(to.x - from.x, to.y - from.y) < 30) return;
    poi(function () { luce(from, to); });
  }
  function luce(from, to) {
    var b = document.createElement('i'); b.className = 'sc-luce'; document.body.appendChild(b);
    var mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 26 - Math.abs(to.x - from.x) * .08;
    var an = play(b, [{ transform: 'translate(' + from.x + 'px,' + from.y + 'px) scale(.3)', opacity: 0 }, { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1)', opacity: 1, offset: .45 }, { transform: 'translate(' + to.x + 'px,' + to.y + 'px) scale(.5)', opacity: .9 }], { duration: 480, easing: 'cubic-bezier(.45,.1,.35,1)' });
    if (!an) { b.remove(); return; }
    an.onfinish = an.oncancel = function () { b.remove(); ring(to.x, to.y); };
  }
  function ring(x, y) {
    if (still()) return; var o = document.createElement('i'); o.className = 'sc-onda'; document.body.appendChild(o);
    var an = play(o, [{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.45)', opacity: .9 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1.5)', opacity: 0 }], { duration: 460, easing: 'ease-out' });
    if (an) an.onfinish = an.oncancel = function () { o.remove(); }; else o.remove();
  }
  var mine = null;
  function rail(g) {
    var m = !!(window.Awake && Awake.mine && Awake.mine(App.doc)); if (g.getAttribute('data-mine') !== (m ? '1' : '0')) g.setAttribute('data-mine', m ? '1' : '0');
    if (mine === false && m) muovi(document.getElementById('gv-me') && document.getElementById('gv-me').firstElementChild, [{ translate: '0 0' }, { translate: '0 -9px', offset: .35 }, { translate: '0 0' }], { duration: 480, easing: EASE });
    mine = m;
  }

  /* «tocca a te»: un cartellino che spunta dalla sponda e se ne va. Il tavolo resta sempre visibile */
  function turno(sub) {
    var o = document.querySelector('.sc-turno'); if (o) o.remove();
    var b = document.createElement('div'), r = document.querySelector('.gv-prompt,.gv-now,.dock .now,.tv-status,.hud'); r = r && r.getBoundingClientRect();
    b.className = 'sc-turno'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<b>Tocca a te!</b>' + (sub ? '<small>' + sub + '</small>' : '');
    if (r && r.width) { b.style.left = r.left + r.width / 2 + 'px'; b.style.top = Math.max(150, Math.min(innerHeight - 10, r.top)) + 'px'; } document.body.appendChild(b);
    var bw = -b.offsetWidth / 2, bh = b.offsetHeight, up = 'translate(' + bw + 'px,' + (-bh - 10) + 'px)', a = play(b, [{ transform: 'translate(' + bw + 'px,0) scale(.5)', opacity: 0 }, { transform: up + ' scale(1.06)', opacity: 1, offset: .16 }, { transform: up, opacity: 1, offset: .26 }, { transform: up, opacity: 1, offset: .86 }, { transform: 'translate(' + bw + 'px,' + -bh * .4 + 'px) scale(.8)', opacity: 0 }], { duration: 1700, easing: 'ease-out' });
    if (a) a.onfinish = a.oncancel = function () { b.remove(); }; else setTimeout(function () { b.remove(); }, 1600);
  }

  /* ---------- ultima mossa ---------- */
  var newsN = -1, newsG = null;
  function news(g) {
    var d = game(); if (!d || !d.log || FAM === 'c' || FAM === 'e' || FAM === 'f' || FAM === 's' || root.hasAttribute('data-zitto')) return;
    var mid = document.getElementById('gv-mid'); if (!mid) return;
    var n = document.getElementById('sc-news'), l = d.log[d.log.length - 1];
    if (!n) { n = document.createElement('div'); n.id = 'sc-news'; n.className = 'sc-news'; n.setAttribute('aria-live', 'polite'); g.insertBefore(n, mid); newsN = -1; }
    if (!l) { n.textContent = ''; return; }
    if (l.n === newsN && newsG === App.doc.gid) return;
    var first = newsN < 0; newsN = l.n; newsG = App.doc.gid;
    n.innerHTML = '<i></i><span></span>'; n.lastChild.textContent = l.t; n.firstChild.hidden = l.p == null;
    if (l.p != null) { var c = ''; try { c = pcol(d, l.p); } catch (e) {} if (c) n.firstChild.style.setProperty('--pc', c); }
    if (!first) muovi(n, [{ translate: '0 12px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 300, easing: EASE });
  }

  // la zona di questo pezzo è fra quelle ridisegnate? (z = nomi delle zone cambiate)
  function toccata(n, z) { if (z.app) return true; for (n = n.parentNode; n && n.id !== 'app'; n = n.parentNode) if (n.id && z[n.id]) return true; return false; }

  /* ---------- numeri che cambiano: il numero salta e, se sono punti, ne esce un «+3» che sale ---------- */
  var nums = {}, PUNTI = '.pts,.pl-s,.shl,.sc-tot,.tm-s,.tot';
  function delta(e, d) {
    if (!d || still()) return; var r = e.getBoundingClientRect(); if (!r.width || r.top < 0 || r.top > innerHeight) return;
    var b = document.createElement('b'), x = Math.max(34, Math.min(innerWidth - 34, r.left + r.width / 2)), y = r.top + r.height / 2; b.className = 'sc-piu' + (d < 0 ? ' giu' : ''); b.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
    var w = 20 + b.textContent.length * 12, h = 30; b.style.width = w + 'px';
    function at(dy, k) { return 'translate(' + (x - w / 2) + 'px,' + (y + dy - h / 2) + 'px) scale(' + k + ')'; }
    poi(function () { document.body.appendChild(b); var a = play(b, [{ transform: at(0, .3), opacity: 0 }, { transform: at(22, 1.16), opacity: 1, offset: .2 }, { transform: at(20, 1), opacity: 1, offset: .32 }, { transform: at(20, 1), opacity: 1, offset: .78 }, { transform: at(2, .5), opacity: 0 }], { duration: 1250, easing: EASE });
    if (a) a.onfinish = a.oncancel = function () { b.remove(); }; else b.remove(); });
  }
  function numbers(g, z) {
    var seen = {}; chips(g).forEach(function (n, i) {
      var id = n.className.split(' ')[0] + whoIs(n) + i, was = nums[id], now = [], k = 0, detto = false; if (was && !toccata(n, z)) { seen[id] = was; return; }
      Array.prototype.forEach.call(n.querySelectorAll('b,span,i,small'), function (e) {
        if (e.childElementCount && !e.matches('.pts')) return; var t = e.textContent; if (!t || t.length > 7 || !/\d/.test(t)) return; t = t.replace(/Σ/, '').trim(); if (!/^[+−-]?\d+$/.test(t) || e.closest('.pv,.pl-av')) return;
        now.push(t); if (was && was.length > k && was[k] !== t) {
          muovi(e, [{ scale: '1' }, { scale: '1.55', offset: .35 }, { scale: '1' }], { duration: 520, easing: EASE });
          if (!detto && e.closest(PUNTI)) { detto = true; delta(e, +t.replace('−', '-') - +was[k].replace('−', '-')); }
        } k++;
      });
      seen[id] = now;
    }); nums = seen;
  }

  /* ---------- carte in mano: scorrono al nuovo posto (FLIP), quelle nuove arrivano dal basso ---------- */
  var HAND = '.handrow,.hand-row,.tv-hand,.dock .hand,.sc-mano', pos = {};
  function key(n) { var k = n.getAttribute('data-id') || n.getAttribute('data-c') || n.getAttribute('data-card'); if (k) return k; k = n.getAttribute('aria-label'); if (k) return k; var h = 0, s = n.innerHTML, i = 0, st = Math.max(1, Math.floor(s.length / 300)); for (; i < s.length; i += st) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }
  function hands(g, z) {
    Array.prototype.forEach.call(g.querySelectorAll(HAND), function (box, bi) {
      if (pos[bi] && !toccata(box.firstElementChild || box, z)) return; var was = pos[bi], now = {}, cnt = {}, fresh = 0, kids = box.children; if (kids.length > 26) return;
      Array.prototype.forEach.call(kids, function (n) {
        var k = key(n); cnt[k] = (cnt[k] || 0) + 1; k += '#' + cnt[k]; var p = { x: n.offsetLeft, y: n.offsetTop }; now[k] = p; if (!was) return;
        var o = was[k]; if (o) { if (Math.abs(o.x - p.x) > 2 || Math.abs(o.y - p.y) > 2) muovi(n, [{ translate: (o.x - p.x) + 'px ' + (o.y - p.y) + 'px' }, { translate: '0 0' }], { duration: 340, easing: EASE }); }
        else muovi(n, [{ translate: '0 46px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 380, delay: Math.min(6, fresh++) * 45, easing: EASE, fill: 'backwards' });
      }); pos[bi] = now;
    });
  }

  /* ---------- il centro cambia: i pezzi entrano uno dopo l'altro ---------- */
  var sign = {};
  function stage(z) {
    if (!z) return; var kids = Array.prototype.slice.call(z.children), s = kids.map(function (n) { return n.className.toString().split(' ')[0]; }).join('|'), was = sign[z.id]; sign[z.id] = s;
    if (was == null || was === s) return; var old = was.split('|');
    kids.filter(function (n, i) { return old.indexOf(n.className.toString().split(' ')[0]) < 0; }).slice(0, 8).forEach(function (n, i) { muovi(n, [{ translate: '0 16px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 340, delay: i * 50, easing: EASE, fill: 'backwards' }); });
  }
  var said = '';
  function prompt() { var p = document.querySelector('#gv-prompt .pr-txt'); if (!p) return; var t = p.textContent.replace(/\d+/g, ''); if (t === said) return; said = t; muovi(p, [{ translate: '0 10px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: EASE }); }

  /* ---------- il tavolo fa posto: quando la sponda cresce o si stringe, mappa, carte e sponda scorrono al nuovo posto ---------- */
  var posti = {}, firma = {}, ZONE = ['gv-mid', 'gv-board', 'gv-main', 'table', 'tv-table'], SPONDA = ['gv-prompt', 'gv-me', 'gv-side'];
  function abs(n) { var x = 0, y = 0; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x, y: y }; }
  function room() {
    var now = {}, was = posti;
    function put(k, n, x, y, w, h, tira) {
      now[k] = { x: x, y: y, w: w, h: h }; var o = was[k]; if (!o || !w || !h) return;
      var dx = o.x + o.w / 2 - (x + w / 2), dy = tira ? o.y + o.h / 2 - (y + h / 2) : o.y - y, r = tira ? Math.min(o.w / w, o.h / h) : 1; if (!tira) dx = 0;
      if (Math.abs(dy) > innerHeight * .6 || Math.abs(dx) > innerWidth * .6 || r > 2.2 || r < .45 || (Math.abs(dx) < 4 && Math.abs(dy) < 4 && Math.abs(r - 1) < .02)) return;
      muovi(n, [{ translate: dx + 'px ' + dy + 'px', scale: '' + r }, { translate: '0 0', scale: '1' }], { duration: 360, easing: EASE });
    }
    ZONE.forEach(function (id) {
      var z = document.getElementById(id); if (!z || !z.offsetWidth) return; var a = abs(z), kids = z.children, f = [a.x, a.y, z.offsetWidth, z.offsetHeight, kids.length].join(); if (kids.length > 12) return;
      if (firma[id] === f) { for (var o in was) if (o.lastIndexOf(id + '|', 0) === 0) now[o] = was[o]; return; } firma[id] = f;
      Array.prototype.forEach.call(kids, function (n, i) {
        var c = n.getAttribute('class') || '', k = id + '|' + c.split(' ')[0] + i, svg = /^svg$/i.test(n.tagName);
        if (svg) return put(k, n, a.x, a.y, z.clientWidth, z.clientHeight, true);
        if (!n.offsetWidth || /absolute|fixed/.test(n.style.position)) return; var p = abs(n);
        put(k, n, p.x, p.y - z.scrollTop, n.offsetWidth, n.offsetHeight, /(^| )(hive-w|mappa|board)( |$)/.test(c));
      });
    });
    SPONDA.forEach(function (id) { var n = document.getElementById(id); if (!n || !n.offsetWidth) return; var p = abs(n); if (was[id] && p.y > was[id].y) { now[id] = { x: p.x, y: p.y, w: n.offsetWidth, h: n.offsetHeight }; return; } put(id, n, p.x, p.y, n.offsetWidth, n.offsetHeight, false); });
    posti = now;
  }

  /* ---------- il sipario ---------- */
  var opened = null;
  function curtain() {
    var d = App.doc, id = (d.gid || '') + App.code; if (opened === id) return; var again = opened != null; opened = id; nums = {}; pos = {}; sign = {}; posti = {}; firma = {}; lastOn = lastPt = mine = visto = null; newsN = -1; said = '';
    if (still() || !document.body.animate || root.hasAttribute('data-nosipario')) return;
    var s = document.createElement('div'); s.className = 'sc-sipario'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i></i><i></i>'; document.body.appendChild(s);
    var meta = Math.ceil(innerWidth * .52) + 4, hold = again ? 260 : 420, o = { duration: 620, delay: hold, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' };
    play(s, [{ scale: '1.06' }, { scale: '1' }], { duration: hold + 200, easing: 'ease-out' });
    var a = play(s.firstChild, [{ transform: 'translateX(0)' }, { transform: 'translateX(' + -meta + 'px)' }], o); play(s.lastChild, [{ transform: 'translateX(0)' }, { transform: 'translateX(' + meta + 'px)' }], o);
    if (a) a.onfinish = a.oncancel = function () { s.remove(); }; else s.remove(); setTimeout(function () { s.remove(); }, 1800);
  }

  /* ---------- coriandoli: un solo foglio per tutti i giochi, per la fine della partita ---------- */
  var feast = null;
  function festa(n) {
    if (still() || feast) return; var c = document.createElement('canvas'), W = innerWidth, H = innerHeight, k = Math.min(2, window.devicePixelRatio || 1); c.className = 'sc-festa'; c.width = W * k; c.height = H * k; document.body.appendChild(c); feast = c;
    var x = c.getContext('2d'), cs = getComputedStyle(root), col = ['--w-acc', '--w-sec', '--w-mid'].map(function (v) { return cs.getPropertyValue(v).trim() || '#ffd24a'; }).concat('#fffaf0'), P = [], t0 = performance.now(), i;
    n = n || (W < 700 ? 90 : 160); for (i = 0; i < n; i++) { var side = i % 2; P.push({ x: side ? W + 10 : -10, y: H * (.55 + Math.random() * .3), vx: (side ? -1 : 1) * (160 + Math.random() * 420) * Math.min(1.4, W / 600), vy: -(520 + Math.random() * 620), r: Math.random() * 6, w: Math.random() * 9 - 4.5, s: 6 + Math.random() * 8, c: col[i % col.length], o: i % 5 === 0, d: Math.random() * .35 }); }
    var last = t0; (function step(t) {
      var dt = Math.min(.034, (t - last) / 1000), age = (t - t0) / 1000; last = t; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); var alive = 0;
      P.forEach(function (p) { if (age < p.d) { alive++; return; } p.vy += 980 * dt; p.vx *= 1 - .9 * dt; if (p.vy > 230) p.vy = 230; p.x += p.vx * dt + Math.sin(age * 4 + p.w) * .6; p.y += p.vy * dt; p.r += p.w * dt; if (p.y > H + 20) return; alive++; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.scale(1, Math.abs(Math.cos(age * 5 + p.w))); if (p.o) { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 7); x.fill(); } else x.fillRect(-p.s / 2, -p.s * .3, p.s, p.s * .6); x.restore(); });
      if (alive && age < 6 && !document.hidden) requestAnimationFrame(step); else { c.remove(); feast = null; }
    })(t0);
  }

  /* ---------- osservatore ---------- */
  var ZONES = { 'gv-pl': 1, 'gv-opp': 1, 'gv-teams': 1, 'gv-players': 1, 'gv-me': 1, table: 1, tv: 1 };
  function counts(g) { ['gv-pl', 'gv-opp', 'gv-teams', 'gv-players'].forEach(function (id) { var z = document.getElementById(id); if (z && z.getAttribute('data-n') !== '' + z.children.length) { z.setAttribute('data-n', z.children.length); z.classList.toggle('molti', z.children.length > 6); } }); segni(g); }
  // classi semplici al posto delle regole «se contiene…» (:has), che a ogni mossa facevano ricalcolare tutto il tavolo
  function segni(g) {
    Array.prototype.forEach.call(g.querySelectorAll('.tag.bot,.sauto,.tag.ok'), function (t) { var c = t.closest('.opp,.pl,.pchip,.seat-t,.seat'); if (c) c.classList.add(t.classList.contains('ok') ? 'sc-ok' : 'sc-auto'); });
    var m = document.getElementById('gv-me'); g.classList.toggle('me-vuota', !!m && !m.firstChild);
  }
  // contano solo i pezzi nuovi: lo scatto di un orologio cambia un testo, e la riga dell'ultima mossa la scrive questo file
  function vero(m) { if (m.target.id === 'sc-news' || m.target.parentNode && m.target.parentNode.id === 'sc-news') return false; for (var i = 0; i < m.addedNodes.length; i++) if (m.addedNodes[i].nodeType === 1 && m.addedNodes[i].id !== 'sc-news') return true; for (i = 0; i < m.removedNodes.length; i++) if (m.removedNodes[i].nodeType === 1 && m.removedNodes[i].id !== 'sc-news') return true; return false; }
  var ids = {}, raf = 0;
  function seen(list) {
    var some = false; list.forEach(function (m) { if (!vero(m)) return; some = true; var t = m.target; if (t.id) ids[t.id] = 1; else if (t.closest) { var z = t.closest('[id]'); if (z) ids[z.id] = ids[z.id] || 2; } });
    if (!some) return; if (game() && opened !== (App.doc.gid || '') + App.code) curtain();   // il sipario copre subito: il tavolo dietro si sta ancora montando
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; var k = ids; ids = {}; try { step(k); } catch (e) { if (window.console) console.warn('scena', e); } var c = coda; coda = []; c.forEach(function (f) { try { f(); } catch (e) {} }); });
  }
  function step(k) {
    var g = gv() || document.getElementById('tv'); if (!g || !game()) { opened = window.App && App.doc && App.doc.phase === 'lobby' ? null : opened; return; }
    curtain(); counts(g); rail(g); news(g);   // scritture
    if (still()) { inVista(attivo(g)); nums = {}; pos = {}; posti = {}; firma = {}; lastOn = lastPt = null; if (k['gv-mid']) stage(document.getElementById('gv-mid')); return; }   // niente da muovere: niente da misurare
    var people = k.app || Object.keys(k).some(function (i) { return ZONES[i]; });
    if (people) { turn(g); numbers(g, k); hands(g, k); }
    if (k['gv-mid']) stage(document.getElementById('gv-mid')); if (k['gv-prompt']) prompt(); if (FAM !== 's') room();
  }
  function watch() { var app = document.getElementById('app'); if (app && window.MutationObserver) new MutationObserver(seen).observe(app, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  function entro(n) {   // una scritta volante vicino al bordo rientra nello schermo
    requestAnimationFrame(function () { if (!n.isConnected) return; var r = n.getBoundingClientRect(), d = Math.max(8 - r.left, Math.min(0, innerWidth - 8 - r.right)); if (d) n.style.left = (parseFloat(n.style.left) || 0) + d + 'px'; });
  }
  return { entro: entro, festa: festa, turno: turno, ring: ring, still: still, play: play };
})();
