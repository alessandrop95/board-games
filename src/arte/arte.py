#!/usr/bin/env python3
"""Disegna i manifesti e i fondali dei giochi (src/arte/*.js) e li salva come immagini webp nelle cartelle dei giochi:
  manifesto.webp    copertina grande con il titolo (home e pagina del gioco)
  manifesto-s.webp  la stessa, piccola, per la ludoteca
  tavolo.webp       fondale del tavolo per il telefono; tavolo-l.webp per gli schermi larghi
Serve solo quando si cambia un disegno: le immagini pronte stanno nel repository.
Uso: python src/arte/arte.py [--prova CARTELLA] [--solo manifesti|fondali] [giochi...]     (Playwright con Edge o Chromium)"""
import base64, glob, os, sys
from playwright.sync_api import sync_playwright
QUI = os.path.dirname(os.path.abspath(__file__)); RADICE = os.path.dirname(os.path.dirname(QUI))
a = sys.argv[1:]
def opzione(nome):
    if nome not in a: return None
    i = a.index(nome); v = a[i + 1]; del a[i:i + 2]; return v
prova, solo = opzione('--prova'), opzione('--solo')
file = [os.path.join(QUI, 'pennello.js'), os.path.join(RADICE, 'src', 'shared', 'mondi.js')] + sorted(glob.glob(os.path.join(QUI, 'manifesti-*.js'))) + [os.path.join(QUI, 'fondali.js')]
js = '\n'.join(open(f, encoding='utf-8').read() for f in file)
CARATTERI = open(os.path.join(QUI, 'caratteri.txt'), encoding='utf-8').read().split()
def salva(nome, dati):
    b = base64.b64decode(dati.split(',', 1)[1]); os.makedirs(os.path.dirname(nome), exist_ok=True)
    open(nome, 'wb').write(b); return len(b) // 1024
with sync_playwright() as p:
    try: b = p.chromium.launch(channel='msedge')
    except Exception: b = p.chromium.launch()
    q = b.new_page(); q.on('pageerror', lambda e: print('ERRORE', e))
    q.set_content('<!doctype html><meta charset=utf-8>' + ''.join('<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=%s&display=block">' % c for c in CARATTERI))
    q.add_script_tag(content=js)
    for g in (a or q.evaluate('Object.keys(M)')):
        q.evaluate("""async g => { const m = M[g]; await Promise.all([[m.f, m.w || 400]].concat(m.ff || []).map(f => document.fonts.load((f[1] || 400) + ' 40px "' + f[0] + '"', 'AaGgàèìòù0189'))); }""", g)
        out = q.evaluate("""([g, solo]) => { const m = M[g], r = {};
            const small = (c, w) => { const s = document.createElement('canvas'); s.width = w; s.height = Math.round(c.height * w / c.width); const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, s.width, s.height); return s; };
            if (solo !== 'fondali') { const P = new Painter(600, 800, 1.8, 11); m.d(P); m.t(P); r.manifesto = small(P.c, 720).toDataURL('image/webp', .74); r['manifesto-s'] = small(P.c, 330).toDataURL('image/webp', .76); }
            if (solo !== 'manifesti') [['tavolo', 480, 1040], ['tavolo-l', 1200, 760]].forEach(d => { const P = new Painter(d[1], d[2], 1, 23); F[g](P, MONDI[g]); r[d[0]] = P.c.toDataURL('image/webp', .62); });
            return r; }""", [g, solo])
        d = prova and os.path.join(prova, g) or os.path.join(RADICE, g)
        print(g, ' '.join('%s %d KB' % (k, salva(os.path.join(d, k + '.webp'), v)) for k, v in out.items()), flush=True)
    b.close()
