#!/usr/bin/env python3
"""Genera le pagine dei giochi (un unico index.html autonomo per gioco) dai file in src/.
Uso: python3 build.py"""
import os, re, json, hashlib, builtins, time

def open(f, *a, **k):
    """Come open(), ma con pazienza: su Windows un antivirus o un altro programma può tenere occupata per un attimo la pagina appena scritta."""
    for giro in range(200):
        try: return builtins.open(f, *a, **k)
        except FileNotFoundError: raise
        except OSError:
            if giro == 199: raise
            time.sleep(.15)

ROOT = os.path.dirname(os.path.abspath(__file__))
def r(*p): return open(os.path.join(ROOT, *p), encoding='utf-8').read()

# Il mondo di ogni gioco: colori e carattere del manifesto (src/shared/mondi.js), immagini disegnate da src/arte/arte.py.
MONDI = json.loads(re.search(r'var MONDI = (\{.*\});', r('src', 'shared', 'mondi.js'), re.S).group(1))
# Com'è fatta la schermata di gioco (vedi src/shared/scena.css). s = Skyjo, che tiene il suo tavolo di sempre.
FAMIGLIE = {'a': 'alveare asta bugiardo carovane castelli porto rischio rotte villaggio vocabolario miniera costellazioni eco giradischi sussurri tombola',
            'b': 'cabo flip7 nograzie sushigo prendi6 citadels', 'c': 'conquista disegna emoji fune nomicose sintonia', 'd': 'briscola scopa tressette burraco',
            'e': 'binari-italia catan campi-acciaio machiavelli', 'f': 'gattomina presagio polvere-e-piombo forziere unlock', 's': 'skyjo'}
FAMIGLIA = {g: k for k, v in FAMIGLIE.items() for g in v.split()}
def mix(a, b, t):
    A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#' + ''.join('%02x' % round(x + (y - x) * t) for x, y in zip(A, B))
# manifesto e fondali: una versione sola per gioco, così le pagine e la home chiedono lo stesso indirizzo e il telefono scarica una volta
def arte_v(name): return hashlib.sha1(b''.join(open(os.path.join(ROOT, name, f + '.webp'), 'rb').read() for f in ('manifesto', 'manifesto-s', 'tavolo', 'tavolo-l'))).hexdigest()[:8]
def img(name, f): return f + '.webp?v=' + arte_v(name)
def home():   # index.html è scritto a mano: qui si aggiornano solo le versioni dei manifesti
    p = os.path.join(ROOT, 'index.html'); s = open(p, encoding='utf-8', newline='').read()
    n = re.sub(r'(<a class="game" href="([a-z0-9-]+)/"[^>]*? data-v=")\w*(".*?manifesto-s\.webp\?v=)\w*', lambda m: m.group(1) + arte_v(m.group(2)) + m.group(3) + arte_v(m.group(2)), s)
    if n != s: open(p, 'w', encoding='utf-8', newline='').write(n)
def mondo(name):
    deep, mid, acc, on, sec, font, peso = MONDI[name]
    v = {'deep': deep, 'mid': mid, 'acc': acc, 'acc2': mix(acc, '#ff8a1c', .28), 'on': on, 'sec': sec, 'muted': mix(mid, '#fffaf0', .72), 'dim': mix(mid, '#fffaf0', .5),
         'rail': mix(mix(deep, mid, .1), '#000000', .16), 'rail2': mix(deep, mid, .4), 's1': mix(deep, mid, .46), 's2': mix(deep, mid, .1), 'velo': mix(deep, mid, .2) + 'e0', 'tp': peso}
    v.update({'k%d' % i: mix(v['s2'], '#fffaf0', q) for i, q in ((1, .07), (2, .13), (3, .22))})
    v.update({'manifesto': 'url(%s)' % img(name, 'manifesto'), 'manifesto-s': 'url(%s)' % img(name, 'manifesto-s'), 'tavolo': 'url(%s)' % img(name, 'tavolo'), 'tavolo-l': 'url(%s)' % img(name, 'tavolo-l')})
    corpo = '' if name in ('skyjo',) else '--f-body:var(--f-ui);--f-disp:var(--f-ui);'
    return ':root{' + ''.join('--w-%s:%s;' % x for x in v.items()) + '--f-title:"%s","Gabarito",system-ui,sans-serif;%s}\n' % (font, corpo)

# Sui telefoni (Safari soprattutto) tre cose costano molto più di quanto si vedano, e a volte portavano una partita sotto i
# 10 fotogrammi al secondo: le animazioni che non finiscono mai, i vetri sfocati e le ombre nere calcolate sulla sagoma.
# Qui si riscrivono una volta per tutti i giochi, con variabili che valgono solo sugli schermi a tocco:
#  - decorazioni lente (da 3 secondi in su): ferme al primo fotogramma;
#  - richiami brevi («puoi giocare questa», «in attesa»): tre volte e poi restano accesi sull'ultimo fotogramma;
#  - vetri sfocati e ombre nere: via (le luci colorate restano, dicono qualcosa). Sul computer non cambia niente.
#  - effetti continui che la scheda grafica non sa muovere da sola (ombre, tratteggi, sfondi che scorrono): 8 scatti al secondo
#    invece di 60 fotogrammi (15 per quelli che si vedono una volta sola e durano almeno un secondo). A occhio cambia poco, il lavoro è un settimo.
MOSSE = {'transform', 'opacity', 'translate', 'scale', 'rotate', 'visibility', 'animation-timing-function'}
def pesanti(css):
    out = {}
    for m in re.finditer(r'@keyframes ([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}', css):
        if set(re.findall(r'[{;]\s*([a-z-]+)\s*:', m.group(2))) - MOSSE: out[m.group(1)] = max(1, len({p.strip().replace('from', '0%').replace('to', '100%') for k in re.findall(r'([^{}]+)\{', m.group(2)) for p in k.split(',')} | {'0%', '100%'}) - 1)
    return out
def leggero(css):
    lente = pesanti(re.sub(r'/\*.*?\*/', '', css, flags=re.S))
    def anim(m):
        out = []
        for a in re.split(r',(?![^()]*\))', m.group(2)):
            d = re.search(r'(\d*\.?\d+)(ms|s)\b', a); sec = float(d.group(1)) / (1000 if d.group(2) == 'ms' else 1) if d else 0
            nome = next((w for w in re.findall(r'[\w-]+', a) if w in lente), None); sempre = re.search(r'\binfinite\b', a)
            if nome and 'steps(' not in a and (sempre or sec >= 1):   # quelli brevi (sotto il secondo) restano fluidi
                n = max(2, round(sec * (8 if sempre else 15) / lente[nome]))
                a = re.sub(r'\b(ease-in-out|ease-in|ease-out|ease|linear)\b|var\(--ease\)|cubic-bezier\([^)]*\)', '', a) + ' steps(%d)' % n
            if sempre:
                short = 'calc(' in a or (d and sec < 3)
                a = re.sub(r'\binfinite\b', 'var(--loop-s,infinite)' if short else 'var(--loop-l,infinite)', a)
            out.append(a)
        return m.group(1) + ','.join(out)
    css = re.sub(r'((?<![\w-])animation:)([^;}]*)', anim, css)
    css = re.sub(r'(backdrop-filter:)\s*(?!none)([^;}!]+)', r'\1var(--glass,\2)', css)
    dark = lambda m: 'var(--ds,' + m.group(0) + ')' if re.search(r'rgba?\(0, ?0, ?0|#000\b', m.group(0)) else m.group(0)
    css = re.sub(r'drop-shadow\((?:[^()]|\([^()]*\))*\)', dark, css)
    return '@media (hover:none),(pointer:coarse){:root{--loop-s:3 forwards;--loop-l:infinite paused both;--glass:none;--ds: ;}}\n' + css

# Una regola che finisce con «:is(.a, .b)» il telefono la prova su ogni pezzo della pagina a ogni mossa; scritta come «.a, .b»
# la prova solo sui pezzi con quella classe. Qui si riscrive così quando il significato resta identico (classi di pari peso).
def _pezzi(s, sep):
    out, d, q, c = [], 0, '', ''
    for ch in s:
        if q: q = '' if ch == q else q
        elif ch in '"\'': q = ch
        elif ch in '([': d += 1
        elif ch in ')]': d -= 1
        if ch == sep and not d and not q: out.append(c); c = ''
        else: c += ch
    return out + [c]
def _ultimo(s):
    d = 0; q = ''
    for i in range(len(s) - 1, -1, -1):
        ch = s[i]
        if q: q = '' if ch == q else q
        elif ch in '"\'': q = ch
        elif ch in ')]': d += 1
        elif ch in '([': d -= 1
        elif not d and ch in ' >+~': return i + 1
    return 0
def _apri(sel):
    i = _ultimo(sel); capo, coda = sel[:i], sel[i:]; m = re.search(r':is\(((?:[^()]|\([^()]*\))*)\)', coda)
    if not m: return [sel]
    resto = coda[:m.start()] + coda[m.end():]; arg = [a.strip() for a in _pezzi(m.group(1), ',')]
    if re.search(r'[.#\[]', re.sub(r':[\w-]+\((?:[^()]|\([^()]*\))*\)', '', resto)) or re.match(r'[a-z*]', resto): return [sel]   # ha già una classe o un nome: va già bene
    classi = [re.findall(r'\.[\w-]+|\[[^\]]+\]', a) for a in arg]; pesi = {len(c) for c in classi}
    if any(''.join(c) != a for c, a in zip(classi, arg)) or len(pesi) != 1:
        if not all(re.fullmatch(r'[a-z][a-z0-9]*', a) for a in arg): return [sel]
    return [capo + a + coda[:m.start()] + coda[m.end():] for a in arg]
def piatto(css):
    def una(m):
        s = m.group(1)
        if ':is(' not in s or s.lstrip().startswith('@'): return m.group(0)
        testa = s[:len(s) - len(s.lstrip())]
        return testa + ', '.join(x for p in _pezzi(s.strip(), ',') for x in _apri(p.strip())) + ' {'
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'([^{};]+)\{', una, css)

def solo_mie(css, fam):   # le regole di una famiglia di tavoli non servono nelle pagine delle altre
    def una(m):
        s = m.group(1)
        if 'data-fam' not in s: return m.group(0)
        mie = [p.strip() for p in _pezzi(s.strip(), ',') if not (lambda f: f and fam not in f)(re.findall(r'\[data-fam="(\w)"\]', p))]
        return s[:len(s) - len(s.lstrip())] + ', '.join(mie) + ' {' + m.group(2) + '}' if mie else ''
    return re.sub(r'([^{};]+)\{([^{}]*)\}', una, css)

# fonts: solo i caratteri che servono ai disegni del gioco. Quello per leggere e quello del manifesto si aggiungono qui.
# il ripiego per iOS 15 sta nella testa della pagina: agisce prima che si veda qualcosa (vedi src/shared/vecchi.js)
VECCHI = re.sub(r'/\*.*?\*/|^\s*//[^\n]*', '', r('src', 'shared', 'vecchi.js'), flags=re.S | re.M).strip()
def page(title, desc, theme, fonts, css, js, short):
    name = page.nome; fam = FAMIGLIA[name]; m = MONDI[name]
    css = leggero(css + '\n' + r('src', 'shared', 'mondo.css') + (r('src', 'shared', 'scena.css') if fam != 's' else '') + mondo(name) + (r('src', name, 'scena.css') if os.path.exists(os.path.join(ROOT, 'src', name, 'scena.css')) else ''))
    css = solo_mie(piatto(css), fam)
    titolo = 'family=' + m[5].replace(' ', '+') + ('' if m[6] == 400 else ':wght@%d' % m[6])
    fonts = '&'.join(['family=Gabarito:wght@400..900'] + ([titolo] if titolo.split(':')[0] not in (fonts or '') else []) + ([fonts] if fonts else []))
    theme = m[0]
    return f'''<!doctype html>
<html lang="it"{' class="sc"' if fam != 's' else ''} data-fam="{fam}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{theme}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{short}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="pwa-sw" content="../sw.js" data-scope="../">
<meta name="pp-build" content="@@BUILD@@">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&display=swap">
<link rel="preload" as="image" href="{img(name, 'manifesto')}" fetchpriority="high">
<style>
{css}
</style>
<script>{VECCHI}</script>
</head>
<body>
<div id="app"></div>
<div id="sheet"></div>
<script>
{js}
</script>
</body>
</html>
'''

net = r('src', 'shared', 'kit.js') + '\n' + r('src', 'shared', 'net.js') + '\n' + r('src', 'shared', 'calm.js') + '\n' + r('src', 'shared', 'awake.js') + '\n' + r('src', 'shared', 'look.js') + '\n' + r('src', 'shared', 'scena.js') + '\n' + r('src', 'shared', 'turns.js') + '\n' + r('src', 'shared', 'exit.js') + '\n' + r('src', 'shared', 'score.js') + '\n' + r('src', 'shared', 'coach.js') + '\n' + r('src', 'shared', 'install.js') + '\n' + r('src', 'shared', 'lobby.js') + '\n' + r('src', 'shared', 'nav.js') + '\n' + r('src', 'shared', 'chat.js') + '\n' + r('src', 'shared', 'feste.js') + '\n' + r('src', 'shared', 'replay.js') + '\n' + r('src', 'shared', 'radio.js') + '\n' + r('src', 'shared', 'react.js') + '\n' + r('src', 'shared', 'audio.js') + '\n' + r('src', 'shared', 'alerts.js') + '\n' + r('src', 'shared', 'account.js')

def build_pp():
    pp = 'src/polvere-e-piombo/'
    pp_css = 'html{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}\n' + r(pp, 'style.css')
    pp_js = "window.GAME_PREFIX = 'polvere-piombo/v1/';\n" + '\n'.join(r(pp, f) for f in ['data.js', 'engine.js', 'bot.js', 'cards.js', 'fx.js']) + '\n' + net + '\n' + r(pp, 'sound.js') + '\n' + r(pp, 'table.js') + '\n' + r(pp, 'ui.js')
    open(os.path.join(ROOT, 'polvere-e-piombo', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Bang!', 'Gioco di carte western a ruoli segreti, da 4 a 8 giocatori con le espansioni, ognuno dal proprio telefono.', '#0c1920',
        'family=Rye&family=Zilla+Slab:wght@500;600;700', pp_css, pp_js, 'Polvere&amp;Piombo'))

def build_pr():
    pr = 'src/presagio/'
    pr_js = "window.GAME_PREFIX = 'presagio/v1/';\n" + net + '\n' + '\n'.join(r(pr, f) for f in ['engine.js', 'bot.js', 'cards.js', 'table.js', 'sound.js', 'ui.js'])
    open(os.path.join(ROOT, 'presagio', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Wizard', 'Gioco di carte a prese con previsione, da 3 a 6 giocatori, ognuno dal proprio telefono.', '#06050d',
        'family=Cinzel:wght@400;600;700&family=Cinzel+Decorative:wght@700&family=Cormorant+Garamond:wght@500;600;700', r(pr, 'style.css'), pr_js, 'Presagio'))

def build_gm():
    gm = 'src/gattomina/'
    gm_js = "window.GAME_PREFIX = 'gattomina/v1/';\n" + net + '\n' + '\n'.join(r(gm, f) for f in ['engine.js', 'bot.js', 'cards.js', 'table.js', 'sound.js', 'ui.js'])
    open(os.path.join(ROOT, 'gattomina', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Exploding Kittens', 'Gioco di carte esplosivo con i gatti, da 2 a 5 giocatori, ognuno dal proprio telefono.', '#3a2050',
        '', r(gm, 'style.css'), gm_js, 'Gattomina'))

def build_ca():
    ca = 'src/campi-acciaio/'
    ca_js = "window.GAME_PREFIX = 'campi-acciaio/v1/';\n" + '\n'.join(r(ca, f) for f in ['data.js', 'engine.js', 'bot.js', 'terrain.js', 'art.js', 'board.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(ca, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    open(os.path.join(ROOT, 'campi-acciaio', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Scythe', 'Strategia dieselpunk: cinque fazioni si contendono le campagne intorno a una Fabbrica di mech. Da 2 a 5 giocatori, ognuno dal proprio telefono.', '#1c1915',
        '', r(ca, 'style.css'), ca_js, 'Campi d’Acciaio'))

def build_bi():
    bi = 'src/binari-italia/'
    bi_js = "window.GAME_PREFIX = 'binari-italia/v1/';\n" + '\n'.join(r(bi, f) for f in ['data.js', 'engine.js', 'bot.js', 'painter.js', 'art.js', 'board.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(bi, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    open(os.path.join(ROOT, 'binari-italia', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Ticket to Ride Italy', 'Gioco di treni sulla mappa d’Italia: tratte, traghetti, Paesi confinanti e bonus delle regioni. Da 2 a 5 giocatori, ognuno dal proprio telefono.', '#102027',
        'family=Bodoni+Moda:opsz,wght@6..96,700;6..96,800&family=Barlow:wght@500;700;800', r(bi, 'style.css'), bi_js, 'TtR Italy'))

def build_ct():
    ct = 'src/catan/'
    ct_js = "window.GAME_PREFIX = 'catan/v1/';\n" + '\n'.join(r(ct, f) for f in ['data.js', 'engine.js', 'bot.js', 'painter.js', 'art.js', 'board.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(ct, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    open(os.path.join(ROOT, 'catan', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Catan', 'Coloni su un’isola da scoprire: raccogli risorse, commercia, costruisci strade, colonie e città. Da 3 a 4 giocatori, ognuno dal proprio telefono.', '#0a2b39',
        '', r(ct, 'style.css') + '\n' + r('src', 'shared', 'partita.css'), ct_js, 'Catan'))

def build_mc():
    mc = 'src/machiavelli/'
    mc_js = "window.GAME_PREFIX = 'machiavelli/v1/';\n" + '\n'.join(r(mc, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(mc, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    open(os.path.join(ROOT, 'machiavelli', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Machiavelli', 'Il gioco di carte italiano in cui il tavolo è di tutti: tris, poker e scale da smontare e rimontare. Da 2 a 5 giocatori, ognuno dal proprio telefono.', '#0f2a1f',
        '', r(mc, 'style.css'), mc_js, 'Machiavelli'))

def build_ul():
    ul = 'src/unlock/'
    ul_js = "window.GAME_PREFIX = 'unlock/v1/';\n" + '\n'.join(r(ul, f) for f in ['scen.js', 'engine.js', 'bot.js', 'art.js', 'art2.js', 'art3.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(ul, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'unlock'), exist_ok=True)
    open(os.path.join(ROOT, 'unlock', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Unlock!', 'Escape room cooperativa in carte: scoprite le carte, unite gli oggetti, decifrate i codici e uscite prima che scada il tempo. Da 1 a 6 giocatori, ognuno dal proprio telefono.', '#070d14',
        'family=Bungee&family=Share+Tech+Mono&family=Caveat:wght@600', r(ul, 'cards.css') + '\n' + r(ul, 'style.css'), ul_js, 'Unlock!'))

def build_sk():
    sk = 'src/skyjo/'
    sk_js = "window.GAME_PREFIX = 'skyjo/v1/';\n" + '\n'.join(r(sk, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(sk, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'skyjo'), exist_ok=True)
    open(os.path.join(ROOT, 'skyjo', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Skyjo', 'Il gioco di carte delle griglie: scambia, scopri, fai sparire le colonne uguali e chiudi la manche con meno punti di tutti. Da 2 a 8 giocatori, ognuno dal proprio telefono.', '#1c4ea8',
        'family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800;900', r(sk, 'style.css'), sk_js, 'Skyjo'))

def build_f7():
    f7 = 'src/flip7/'
    f7_js = "window.GAME_PREFIX = 'flip7/v1/';\n" + '\n'.join(r(f7, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(f7, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'flip7'), exist_ok=True)
    open(os.path.join(ROOT, 'flip7', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Flip 7', 'Il gioco di carte dove si tenta la fortuna: pesca, fermati prima del doppione e prova a mettere in fila sette numeri diversi. Da 2 a 8 giocatori, ognuno dal proprio telefono.', '#24104f',
        '', r(f7, 'style.css'), f7_js, 'Flip 7'))

def build_cd():
    cd = 'src/citadels/'
    cd_js = "window.GAME_PREFIX = 'citadels/v1/';\n" + '\n'.join(r(cd, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(cd, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'citadels'), exist_ok=True)
    open(os.path.join(ROOT, 'citadels', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Citadels', 'Il gioco dei personaggi segreti: ogni round scegli chi essere (Assassino, Ladro, Re, Mercante…), raccogli oro e costruisci la città più ricca. Da 4 a 7 giocatori, ognuno dal proprio telefono.', '#1a1232',
        'family=Cinzel:wght@700;800;900', r(cd, 'style.css'), cd_js, 'Citadels'))

def build_cb():
    cb = 'src/cabo/'
    cb_js = "window.GAME_PREFIX = 'cabo/v1/';\n" + '\n'.join(r(cb, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(cb, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'cabo'), exist_ok=True)
    open(os.path.join(ROOT, 'cabo', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Cabo', 'Il gioco di carte della memoria: quattro carte coperte, ne conosci due. Sbircia, spia gli altri, scambia le carte e chiama Cabo quando pensi di avere meno punti di tutti. Da 2 a 6 giocatori, ognuno dal proprio telefono.', '#0c2350',
        '', r(cb, 'style.css'), cb_js, 'Cabo'))

def build_ng():
    ng = 'src/nograzie/'
    ng_js = "window.GAME_PREFIX = 'nograzie/v1/';\n" + '\n'.join(r(ng, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(ng, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'nograzie'), exist_ok=True)
    open(os.path.join(ROOT, 'nograzie', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'No Grazie!', 'Il gioco dei regali che nessuno vuole: prendi la carta o paga un gettone e di\' «No grazie!». Le carte in scala contano solo per la più bassa. Da 3 a 7 giocatori, ognuno dal proprio telefono.', '#4a0b1f',
        '', r(ng, 'style.css'), ng_js, 'No Grazie!'))

def build_sg():
    sg = 'src/sushigo/'
    sg_js = "window.GAME_PREFIX = 'sushigo/v1/';\n" + '\n'.join(r(sg, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(sg, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'sushigo'), exist_ok=True)
    open(os.path.join(ROOT, 'sushigo', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Sushi Go!', 'Il gioco del sushi: tutti insieme scegliete una carta e passate la mano. Tris di sashimi, tempura, gyoza, maki, nigiri sul wasabi e budini. Da 2 a 5 giocatori, ognuno dal proprio telefono.', '#2a1f4a',
        '', r(sg, 'style.css'), sg_js, 'Sushi Go!'))

def build_p6():
    p6 = 'src/prendi6/'
    p6_js = "window.GAME_PREFIX = 'prendi6/v1/';\n" + '\n'.join(r(p6, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(p6, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'prendi6'), exist_ok=True)
    open(os.path.join(ROOT, 'prendi6', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        'Prendi 6!', 'Il gioco delle teste di toro: tutti insieme giocate una carta e chi mette la sesta in una fila se la prende. Vince chi prende meno teste. Da 2 a 10 giocatori, ognuno dal proprio telefono.', '#4f7a2a',
        '', r(p6, 'style.css'), p6_js, 'Prendi 6!'))

def build_nc():
    d = 'src/nomicose/'
    js = "window.GAME_PREFIX = 'nomicose/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'nomicose'), exist_ok=True)
    open(os.path.join(ROOT, 'nomicose', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Nomi, cose, città", "Il gioco di carta e penna a squadre: esce una lettera e con i compagni riempite il foglio prima degli altri, ognuno dal proprio telefono, anche a distanza. Da 2 a 12 giocatori.", '#0e3a30',
        'family=Patrick+Hand', r(d, 'style.css') + '\n' + r('src', 'shared', 'partita.css'), js, "Nomi cose città"))

def build_dg():
    d = 'src/disegna/'
    js = "window.GAME_PREFIX = 'disegna/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'disegna'), exist_ok=True)
    open(os.path.join(ROOT, 'disegna', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Disegna e indovina", "A squadre: uno disegna col dito sul telefono e i compagni indovinano la parola, mentre gli avversari guardano pronti a rubarla. Anche a distanza. Da 4 a 12 giocatori.", '#171c47',
        'family=Grandstander:wght@600;800;900', r(d, 'style.css') + '\n' + r('src', 'shared', 'partita.css'), js, "Disegna"))

def build_br():
    d = 'src/briscola/'
    js = "window.GAME_PREFIX = 'briscola/v1/';\n" + '\n'.join(r(d, f) for f in ['../carte/art.js', 'engine.js', 'bot.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'briscola'), exist_ok=True)
    open(os.path.join(ROOT, 'briscola', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Briscola", "La briscola con le carte italiane, uno contro uno o due contro due con i segni al compagno, ognuno dal proprio telefono anche a distanza.", '#0a3a2c',
        'family=Bitter:wght@700;800', r(d, 'style.css') + r('src', 'shared', 'partita.css') + r('src', 'carte', 'tavolo.css'), js, "Briscola"))

def build_sc():
    d = 'src/scopa/'
    js = "window.GAME_PREFIX = 'scopa/v1/';\n" + '\n'.join(r(d, f) for f in ['../carte/art.js', 'engine.js', 'bot.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'scopa'), exist_ok=True)
    open(os.path.join(ROOT, 'scopa', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Scopa", "La scopa con le carte italiane, uno contro uno o due contro due, anche a Scopone scientifico, ognuno dal proprio telefono anche a distanza.", '#0d3564',
        'family=Bitter:wght@700;800', r(d, 'style.css') + r('src', 'shared', 'partita.css') + r('src', 'carte', 'tavolo.css'), js, "Scopa"))

def build_bu():
    d = 'src/burraco/'
    js = "window.GAME_PREFIX = 'burraco/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'burraco'), exist_ok=True)
    open(os.path.join(ROOT, 'burraco', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Burraco", "Il burraco a coppie con due mazzi e i jolly: scale, tris, pinelle, pozzetto e chiusura, uno contro uno o due contro due, ognuno dal proprio telefono anche a distanza.", '#083a44',
        'family=Bricolage+Grotesque:wght@700;800', r('src', 'shared', 'partita.css') + r(d, 'style.css'), js, "Burraco"))

def build_st():
    d = 'src/sintonia/'
    js = "window.GAME_PREFIX = 'sintonia/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'sintonia'), exist_ok=True)
    open(os.path.join(ROOT, 'sintonia', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Sintonia", "Esce un tema e ognuno scrive di nascosto la prima cosa che gli viene in mente: la squadra fa punti quando i compagni scrivono la stessa parola. Da 3 a 12 giocatori, anche a distanza.", '#6b1245',
        '', r(d, 'style.css') + '\n' + r('src', 'shared', 'partita.css'), js, "Sintonia"))

def build_fn():
    d = 'src/fune/'
    js = "window.GAME_PREFIX = 'fune/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'fune'), exist_ok=True)
    open(os.path.join(ROOT, 'fune', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Tiro alla fune", "Una griglia di lettere uguale per tutti: trova parole con lettere vicine e tira la corda verso la tua squadra, in diretta, ognuno dal proprio telefono anche a distanza. Da 2 a 12 giocatori.", '#7a4a1a',
        '', r(d, 'style.css'), js, "Tiro alla fune"))

def build_cq():
    d = 'src/conquista/'
    js = "window.GAME_PREFIX = 'conquista/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'conquista'), exist_ok=True)
    open(os.path.join(ROOT, 'conquista', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Conquista l’Italia", "Il quiz a squadre sulla mappa: chi risponde giusto per primo conquista una regione, finite quelle libere si strappano agli avversari. Da 2 a 12 giocatori, anche a distanza.", '#1f6fa8',
        '', r(d, 'style.css'), js, "Conquista"))

def build_fz():
    d = 'src/forziere/'
    js = "window.GAME_PREFIX = 'forziere/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'forziere'), exist_ok=True)
    open(os.path.join(ROOT, 'forziere', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Il Forziere Maledetto", "Pirati a ruoli segreti: Levante contro Ponente, con un Pirata o due Corsari nascosti. Prendi una nave, spara bordate e porta il Forziere alla tua bandiera. Da 4 a 8 giocatori.", '#0f2a38',
        'family=Pirata+One', r(d, 'style.css'), js, "Forziere"))

def build_mn():
    d = 'src/miniera/'
    js = "window.GAME_PREFIX = 'miniera/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'miniera'), exist_ok=True)
    open(os.path.join(ROOT, 'miniera', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "La Miniera", "Rischia o fermati: tutti insieme in una miniera piena di pepite e pericoli. A ogni galleria scegli in segreto se andare avanti o tornare al campo. Da 3 a 10 giocatori.", '#24150a',
        '', r(d, 'style.css'), js, "Miniera"))

def build_lb():
    d = 'src/bugiardo/'
    js = "window.GAME_PREFIX = 'bugiardo/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'bugiardo'), exist_ok=True)
    open(os.path.join(ROOT, 'bugiardo', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Dadi del bugiardo", "Il classico gioco di bluff con i dadi: ognuno vede solo i suoi sotto il bicchiere e si dichiara quanti ce ne sono in tutto il tavolo. Alzi o dici «Dubito!»? Da 2 a 8 giocatori.", '#3a0f14',
        '', r(d, 'style.css'), js, "Bugiardo"))

def build_ts():
    d = 'src/tressette/'
    js = "window.GAME_PREFIX = 'tressette/v1/';\n" + '\n'.join(r(d, f) for f in ['../carte/art.js', 'engine.js', 'bot.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'tressette'), exist_ok=True)
    open(os.path.join(ROOT, 'tressette', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Tressette", "Il tressette con le carte italiane, a vincere in coppia con busso, striscio e volo o a perdere fino a 6 giocatori, ognuno dal proprio telefono anche a distanza.", '#4a1024',
        'family=Bitter:wght@700;800', r(d, 'style.css') + r('src', 'shared', 'partita.css') + r('src', 'carte', 'tavolo.css'), js, "Tressette"))

def build_dr():
    d = 'src/rischio/'
    js = "window.GAME_PREFIX = 'rischio/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'rischio'), exist_ok=True)
    open(os.path.join(ROOT, 'rischio', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Dadi e rischio", "Tira cinque dadi e metti da parte valori sempre diversi: ogni tiro in più vale punti, finché un tiro non ti offre niente di nuovo e perdi tutto. Tiri ancora o ti fermi? Da 2 a 8 giocatori.", '#1d1233',
        '', r(d, 'style.css'), js, "Dadi e rischio"))

def build_al():
    d = 'src/asta/'
    js = "window.GAME_PREFIX = 'asta/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'asta'), exist_ok=True)
    open(os.path.join(ROOT, 'asta', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Asta lampo", "Gemme da collezionare e maledizioni da evitare, all’asta una alla volta: tutti offrono in segreto nello stesso momento e se due pareggiano il lotto cresce. Strategia pura, senza bisogno di parlarsi. Da 2 a 6 giocatori.", '#0e1a3a',
        '', r(d, 'style.css'), js, "Asta lampo"))

def build_vb():
    d = 'src/vocabolario/'
    js = "window.GAME_PREFIX = 'vocabolario/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'vocabolario'), exist_ok=True)
    open(os.path.join(ROOT, 'vocabolario', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Vocabolario bugiardo", "Esce una parola italiana vera e rarissima: ognuno inventa una definizione credibile e poi tutti cercano quella vera in mezzo alle bugie. Da 3 a 12 giocatori, anche a distanza.", '#3a1218',
        '', r(d, 'style.css'), js, "Vocabolario"))

def build_es():
    d = 'src/emoji/'
    js = "window.GAME_PREFIX = 'emoji/v1/';\n" + '\n'.join(r(d, f) for f in ['data.js', 'engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'emoji'), exist_ok=True)
    open(os.path.join(ROOT, 'emoji', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Emoji in scena", "A squadre: a turno uno fa il regista e racconta un film, un modo di dire o un personaggio usando solo emoji; i compagni indovinano, se no gli avversari rubano. Da 4 a 12 giocatori, anche a distanza.", '#4d0a1e',
        '', r(d, 'style.css') + '\n' + r('src', 'shared', 'partita.css'), js, "Emoji in scena"))

def build_cs():
    d = 'src/castelli/'
    js = "window.GAME_PREFIX = 'castelli/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'castelli'), exist_ok=True)
    open(os.path.join(ROOT, 'castelli', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Castelli di sabbia", "Cinque spiagge e dieci secchielli di sabbia a round: tutti li dividono in segreto nello stesso momento. Chi ha più sabbia su una spiaggia ci costruisce il castello, la sabbia di chi perde resta per il round dopo, finché non arriva l’onda. Da 2 a 6 giocatori.", '#0b3a46',
        '', r(d, 'style.css'), js, "Castelli"))

def build_po():
    d = 'src/porto/'
    js = "window.GAME_PREFIX = 'porto/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'porto'), exist_ok=True)
    open(os.path.join(ROOT, 'porto', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Il Porto", "Al molo attraccano navi cariche di pesce, sale, spezie e stoffa: a ogni turno ne scarichi una nel tuo magazzino e consegni gli ordini dei mercanti. Da 2 a 4 giocatori.", '#0f3c56',
        '', r(d, 'style.css'), js, "Il Porto"))

def build_av():
    d = 'src/alveare/'
    js = "window.GAME_PREFIX = 'alveare/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'alveare'), exist_ok=True)
    open(os.path.join(ROOT, 'alveare', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Alveare", "Si posano a turno le api del proprio colore sulle celle dell’alveare: chi circonda meglio i fiori ne prende il polline. Da 2 a 4 giocatori.", '#3a2406',
        '', r(d, 'style.css'), js, "Alveare"))

def build_cv():
    d = 'src/carovane/'
    js = "window.GAME_PREFIX = 'carovane/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'carovane'), exist_ok=True)
    open(os.path.join(ROOT, 'carovane', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Carovane", "Cinque cammelli corrono verso l’oasi e sono di tutti: giochi le carte per spingerli e scommetti su chi arriva primo. Da 2 a 6 giocatori.", '#4a2412',
        '', r(d, 'style.css'), js, "Carovane"))

def build_vg():
    d = 'src/villaggio/'
    js = "window.GAME_PREFIX = 'villaggio/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'villaggio'), exist_ok=True)
    open(os.path.join(ROOT, 'villaggio', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Villaggio", "Tre abitanti a testa da mandare ogni round nel bosco, alla cava, nei campi e al cantiere per costruire case e botteghe. Se un posto è occupato, è occupato. Da 2 a 4 giocatori.", '#1f3a1a',
        '', r(d, 'style.css'), js, "Villaggio"))

def build_rv():
    d = 'src/rotte/'
    js = "window.GAME_PREFIX = 'rotte/v1/';\n" + '\n'.join(r(d, f) for f in ['engine.js', 'bot.js', 'art.js', 'rules.js']) + '\n' + net + '\n' + '\n'.join(r(d, f) for f in ['sound.js', 'ui.js', 'view.js', 'sheets.js'])
    os.makedirs(os.path.join(ROOT, 'rotte'), exist_ok=True)
    open(os.path.join(ROOT, 'rotte', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(
        "Rotte di vento", "Regata a vela su una mappa a esagoni: tutti scelgono la rotta insieme, ma il vento cambia per tutti. Gira le boe e taglia per primo il traguardo. Da 2 a 6 giocatori.", '#0a2a4a',
        '', r(d, 'style.css'), js, "Rotte di vento"))

# Tombola, Senza eco, Costellazioni, Sussurri e Giradischi: tavolo e stile comuni in src/shared/tavolo.js e tavolo.css
def build_tavolo(name, title, desc, theme, fonts, short, extra=()):
    d = 'src/' + name + '/'
    rules = list(extra) + [d + f for f in ('data.js',) if os.path.exists(os.path.join(ROOT, d, f))] + [d + f for f in ('engine.js', 'bot.js', 'art.js', 'rules.js')]
    js = "window.GAME_PREFIX = '" + name + "/v1/';\n" + '\n'.join(r(f) for f in rules) + '\n' + net + '\n' + r(d, 'sound.js') + '\n' + r(d, 'ui.js') + '\n' + r('src', 'shared', 'tavolo.js') + '\n' + r(d, 'view.js')
    os.makedirs(os.path.join(ROOT, name), exist_ok=True)
    open(os.path.join(ROOT, name, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(title, desc, theme, fonts, r('src', 'shared', 'tavolo.css') + r(d, 'style.css'), js, short))

def build_to(): build_tavolo('tombola', 'Tombola', 'La tombola delle feste sul telefono: cartelle, smorfia e premi. I numeri li estrae il computer, chi tiene il tabellone oppure il vostro panariello vero. Da 2 a 20 giocatori.', '#06241a', 'family=Yeseva+One', 'Tombola')
def build_se(): build_tavolo('eco', 'Senza eco', 'Scrivi un indizio per far indovinare la parola a chi ascolta: se un altro scrive lo stesso, fate eco e sparite tutti e due. Da 3 a 10 giocatori.', '#16133a', '', 'Senza eco', ('src/shared/parole.js',))
def build_cz(): build_tavolo('costellazioni', 'Costellazioni', 'Venticinque parole in cielo e un solo indizio per collegarne più di una: a squadre, con l’Astronomo che conosce la mappa, oppure tutti insieme anche in 2. Da 2 a 12 giocatori.', '#0a0c2c', '', 'Costellazioni', ('src/shared/parole.js',))
def build_su(): build_tavolo('sussurri', 'Sussurri', 'Fate domande segrete al vostro fantasma per scoprire l’oggetto della villa. Risponde una lettera alla volta e leggono tutti: fermatelo appena avete capito. Da 2 a 10 giocatori.', '#1b1029', 'family=Caveat:wght@700', 'Sussurri', ('src/shared/parole.js',))
def build_gd(): build_tavolo('giradischi', 'Giradischi', 'Parte una canzone: è più vecchia o più nuova dei tuoi dischi? Mettila al posto giusto nel tempo, con il DJ a turno o senza audio. Da 2 a 10 giocatori.', '#1c0f09', 'family=Righteous', 'Giradischi')

# Uso: python3 build.py [giochi…]  (senza argomenti li ricostruisce tutti)
# Nomi: polvere-e-piombo, presagio, gattomina, campi-acciaio, binari-italia, catan, machiavelli, unlock, skyjo, flip7, citadels, cabo, nograzie, sushigo, prendi6, nomicose, disegna, briscola, scopa, burraco, sintonia, fune, conquista, forziere, miniera, bugiardo, tressette, rischio, asta, vocabolario, emoji, castelli, porto, alveare, carovane, villaggio, rotte, tombola, eco, costellazioni, sussurri, giradischi
GAMES = {'polvere-e-piombo': build_pp, 'presagio': build_pr, 'gattomina': build_gm, 'campi-acciaio': build_ca, 'binari-italia': build_bi, 'catan': build_ct, 'machiavelli': build_mc, 'unlock': build_ul, 'skyjo': build_sk, 'flip7': build_f7, 'citadels': build_cd, 'cabo': build_cb, 'nograzie': build_ng, 'sushigo': build_sg, 'prendi6': build_p6, 'nomicose': build_nc, 'disegna': build_dg, 'briscola': build_br, 'scopa': build_sc, 'burraco': build_bu, 'sintonia': build_st, 'fune': build_fn, 'conquista': build_cq, 'forziere': build_fz, 'miniera': build_mn, 'bugiardo': build_lb, 'tressette': build_ts, 'rischio': build_dr, 'asta': build_al, 'vocabolario': build_vb, 'emoji': build_es, 'castelli': build_cs, 'porto': build_po, 'alveare': build_av, 'carovane': build_cv, 'villaggio': build_vg, 'rotte': build_rv, 'tombola': build_to, 'eco': build_se, 'costellazioni': build_cz, 'sussurri': build_su, 'giradischi': build_gd}
import sys
# Versione di ogni pagina: impronta del suo contenuto, scritta nella pagina e in version.json. Le app aperte da
# tempo confrontano la loro con quella pubblicata e si aggiornano da sole (vedi Fresh in src/shared/net.js).
VERS = os.path.join(ROOT, 'version.json')
try: vers = json.load(open(VERS, encoding='utf-8'))
except Exception: vers = {}
for name in (sys.argv[1:] or list(GAMES)):
    page.nome = name; GAMES[name]()
    f = os.path.join(ROOT, name, 'index.html')
    html = open(f, encoding='utf-8').read()
    v = hashlib.sha1(html.encode('utf-8')).hexdigest()[:12]
    open(f, 'w', encoding='utf-8', newline='\n').write(html.replace('content="@@BUILD@@"', 'content="%s" data-game="%s"' % (v, name), 1))
    vers[name] = v
open(VERS, 'w', encoding='utf-8', newline='\n').write(json.dumps(dict(sorted(vers.items())), indent=1) + '\n')
home()
print('ok')
