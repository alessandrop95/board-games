# gioco: comuni
"""Rete difficile, come su certi iPhone aperti dal browser. Un aggiornamento perso si recupera da solo (chi guarda e
chi regge il tavolo); una mossa persa riparte presto; un server che non risponde non blocca gli altri; senza server la
home lo dice invece di «Nessun tavolo aperto»; accesso possibile anche se server.json non arriva o la risposta della
registrazione si perde; dati del sito bloccati; sui telefoni neve e decorazioni ferme; prima visita leggera.
Gira con Chromium e, se c'è, con WebKit (il motore di Safari). Serve: broker su 8897 (vedi tests/run.sh).
BASE=http://… prova un'altra copia del sito; MOTORI=webkit sceglie il motore."""
import json, os, re, socket, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://localhost:8897/'); BR = 'ws://localhost:8897/'
# un server che accetta la connessione e poi tace (come uno guasto): nessuna risposta, nessun rifiuto
mute = socket.socket(); mute.bind(('127.0.0.1', 0)); mute.listen(50); DEAD = 'ws://127.0.0.1:%d/' % mute.getsockname()[1]
errs = []

def run(p, eng):
    try: br = getattr(p, eng).launch()
    except Exception as e:
        print('(%s non installato: salto)' % eng); return
    T = lambda n, ok, x='': t('[%s] %s' % (eng, n), ok, x)
    phone = {k: v for k, v in p.devices['iPhone 13'].items() if k != 'default_browser_type'}
    def page(path, broker=BR, nick=None, init='', routes=None, wait=True):
        c = br.new_context(**phone, service_workers='block')
        c.add_init_script("try{%slocalStorage.setItem('sk-intro-done','1')}catch(e){}" % ("localStorage.setItem('pp-nick',%s);" % json.dumps(nick) if nick else '') + init)
        if routes: routes(c)
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(eng + ': ' + str(e)))
        pg.goto(BASE + path + ('&' if '?' in path else '?') + 'broker=' + broker)
        return pg
    def ok(pg, js, s=12):
        t0 = time.time()
        try: pg.wait_for_function(js, timeout=s * 1000); return round(time.time() - t0, 1)
        except Exception: return None
    def seats(n): return 'App.doc && App.doc.seats.length === %d' % n

    # ---------- aggiornamenti persi ----------
    A = page('skyjo/', nick='Ale'); ok(A, 'window.App && window.Net'); A.click('[data-act=create]'); ok(A, 'App.doc && App.doc.code'); code = A.evaluate('App.code')
    B = page('skyjo/?t=' + code, nick='Bea'); ok(B, seats(2)); ok(A, seats(2))
    B.wait_for_timeout(1500)
    # Bea perde lo stato (e solo quello) mentre si aggiunge un automatico
    B.evaluate("""() => { const c = Net._debug().clients[0], f = c.ws.onmessage, D = new TextDecoder(); window.__lost = 0;
      c.ws.onmessage = (e) => { const s = D.decode(new Uint8Array(e.data)); if (!window.__heal && s.includes('/state') && s.includes('"seats"')) { window.__lost++; window.__heal = true; return; } return f.call(c.ws, e); }; }""")
    A.evaluate("Net.hostApply(function (d) { d.nota = 'x1'; return true; })")
    s = ok(B, "App.doc.nota === 'x1'", 8)
    T('aggiornamento perso: chi guarda si rimette in pari da solo', s is not None and B.evaluate('__lost') == 1, (s, B.evaluate('__lost')))
    # lo stato dell'host non arriva al server: si ripubblica da solo
    A.evaluate("""() => { const c = Net._debug().clients[0], o = c.publish; let n = 0;
      c.publish = function (tp, p, r) { if (/state$/.test(tp) && !n++) return true; return o.call(this, tp, p, r); }; }""")
    A.evaluate("Net.hostApply(function (d) { d.nota = 'x2'; return true; })")
    s = ok(B, "App.doc.nota === 'x2'", 10)
    T('aggiornamento mai arrivato al server: chi regge il tavolo lo ripubblica', s is not None, s)
    # la mossa si perde: il secondo tentativo parte presto
    B.evaluate("""() => { const c = Net._debug().clients[0], o = c.publish; let n = 0; window.__acts = [];
      c.publish = function (tp, p, r) { if (/act$/.test(tp)) { __acts.push(Date.now()); if (!n++) return true; } return o.call(this, tp, p, r); }; }""")
    B.evaluate("Net.send({ k: 'prova' }).catch(function () {})")
    s = ok(B, '__acts.length > 1', 5); gap = B.evaluate('__acts.length > 1 ? __acts[1] - __acts[0] : 0')
    T('mossa persa: si riprova in meno di due secondi', s is not None and gap < 2000, gap)
    T('nessun giro a vuoto quando è tutto in pari', B.evaluate("(async () => { const c = Net._debug().clients[0], o = c.resub; let n = 0; c.resub = function (x) { if (/state$/.test(x)) n++; return o.call(this, x); }; await new Promise(r => setTimeout(r, 7000)); return n; })()") == 0)

    # ---------- un server muto, da solo e insieme a uno buono ----------
    H = page('', DEAD + ',' + BR); s = ok(H, "document.getElementById('open-tables').innerText.includes('Tavolo di Ale') || document.getElementById('open-tables').innerText.includes('Ale')", 15)
    T('server muto in cima alla lista: i tavoli si trovano lo stesso', s is not None, (s, H.inner_text('#open-tables')))
    H.reload(); s2 = ok(H, "document.getElementById('open-tables').innerText.includes('Ale')", 15)
    T('…e alla seconda apertura si parte dal server buono', s2 is not None and s2 < 3.5, s2)
    N = page('', DEAD); N.wait_for_timeout(9500); s = N.inner_text('#open-tables')
    T('nessun server: la home lo dice, con «Riprova»', 'Non riesco a collegarmi' in s and 'Nessun tavolo' not in s and N.locator('[data-retry]').count() == 1, s)
    A.evaluate('Net.closeTable()'); A.wait_for_timeout(600)

    # ---------- accesso ----------
    calls = []
    def server(first_register_lost=False, conf='abort'):
        def add(c):
            c.route('**/server.json', lambda r: r.abort() if conf == 'abort' else r.fulfill(json={'url': 'https://prova.supabase.co', 'anon': 'x', 'fn': 'https://prova.supabase.co/functions/v1/notify', 'vapid': ''}))
            def rpc(r):   # mai il server vero
                fn = r.request.url.split('/')[-1]; calls.append(fn); u = {'token': '00000000-0000-4000-8000-000000000001', 'id': 'a1', 'username': 'Ale'}
                h = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'}
                if r.request.method == 'OPTIONS': return r.fulfill(status=200, headers=h)
                if fn == 'register' and first_register_lost: return r.abort()
                out = dict(u, recovery='AAAA-BBBB-CCCC') if fn == 'register' else u if fn in ('login', 'me') else {'recovery': 'DDDD-EEEE-FFFF'} if fn == 'new_recovery' else []
                r.fulfill(json=out, headers=h)
            c.route(re.compile(r'https://[a-z]+\.supabase\.co/.*'), rpc)
        return add
    def register(pg):
        pg.click('[data-pa="open"][data-v="login"]'); pg.click('[data-pa="tab"][data-v="register"]')
        pg.fill('[name=u]', 'Ale'); pg.fill('[name=p]', 'segreto1'); pg.fill('[name=p2]', 'segreto1'); pg.click('.kit-sheet form [type=submit]')
    R = page('', routes=server()); s = ok(R, "/Accedi/.test(document.getElementById('account-slot').innerText)", 8)
    T('server.json non arriva: «Accedi» c’è lo stesso', s is not None, R.inner_text('#account-slot'))
    if s is not None:
        register(R); s = ok(R, "document.querySelector('.pa-code')", 8)
        T('…e ci si registra', s is not None)
    calls.clear(); R2 = page('', routes=server(first_register_lost=True)); ok(R2, "/Accedi/.test(document.getElementById('account-slot').innerText)", 8)
    if R2.locator('[data-pa="open"][data-v="login"]').count():
        register(R2); s = ok(R2, "document.querySelector('.pa-code') && /DDDD/.test(document.querySelector('.pa-code').innerText)", 10)
        T('risposta della registrazione persa: si entra e il codice di recupero c’è', s is not None, calls[-8:])
    BLOCKED = "try{Object.defineProperty(window,'localStorage',{configurable:true,get:function(){throw new DOMException('bloccato','SecurityError')}});Object.defineProperty(window,'sessionStorage',{configurable:true,get:function(){throw new DOMException('bloccato','SecurityError')}})}catch(e){}"
    K = page('', routes=server(conf='ok'), init=BLOCKED); s = ok(K, "/Accedi/.test(document.getElementById('account-slot').innerText)", 8)
    if s is not None: register(K); s = ok(K, "/non conserva i dati/.test(document.body.innerText)", 8)
    T('dati del sito bloccati: lo si spiega e non si perde l’accesso', s is not None and 'Ale' in K.inner_text('#account-slot'), K.inner_text('#account-slot'))

    # ---------- telefono: niente lavoro inutile ----------
    F = page('flip7/?feste=1', nick='Ale'); F.wait_for_timeout(1500)
    PIX = "(() => { const c = document.querySelector('.feste-snow'); if (!c) return 'no'; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 3; i < d.length; i += 4) h = (h * 31 + d[i]) | 0; return h; })()"
    a = F.evaluate(PIX); F.wait_for_timeout(500); T('neve presente ma ferma', a != 'no' and a == F.evaluate(PIX), a)
    F.evaluate("['pointerdown','touchstart','keydown'].forEach(function (e) { document.dispatchEvent(new Event(e, { bubbles: true })); })"); F.wait_for_timeout(400)
    n = F.evaluate("document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity).length")
    T('nessuna animazione senza fine in moto', n == 0, n)
    g = F.evaluate("[...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e), v = s.backdropFilter || s.webkitBackdropFilter; return v && v !== 'none'; }).length")
    T('nessun vetro sfocato', g == 0, g)
    br.close()

with sync_playwright() as p:
    for eng in os.environ.get('MOTORI', 'chromium,webkit').split(','): run(p, eng)
sw = open(os.path.join(os.path.dirname(__file__), '..', '..', 'sw.js'), encoding='utf-8').read()
core = sw[sw.index('var CORE = ['):]; core = core[:core.index('];')]
t('prima visita: si salva la home, non tutti i giochi', 'src/shared/net.js' in core and 'skyjo' not in core and core.count("'./") < 20, core.count("'./"))
t('nessun errore nelle pagine', not errs, errs[:4])
done()
