#!/usr/bin/env python3
"""Icona dell'app: tre carte a ventaglio con una pedina, nei colori della home. Disegno originale.
Scrive icon.svg e ne ricava le immagini: icon-192 e icon-512 (angoli tondi), icon-180 (iPhone: quadrata, gli angoli li arrotonda lui)
e icon-maskable-512 (Android: quadrata e con il disegno più piccolo, perché il telefono ne ritaglia i bordi).
Uso: python src/arte/icona.py [CARTELLA]     (Playwright con Edge o Chromium; senza cartella aggiorna quelle dell'app)"""
import math, os, sys
from playwright.sync_api import sync_playwright
RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DOVE = sys.argv[1] if len(sys.argv) > 1 else RADICE

def raggi(cx, cy, r, n):
    d = ''
    for i in range(n):
        a, b = (i / n) * 2 * math.pi, ((i + .5) / n) * 2 * math.pi
        d += 'M%d %dL%.0f %.0fL%.0f %.0fZ' % (cx, cy, cx + r * math.cos(a), cy + r * math.sin(a), cx + r * math.cos(b), cy + r * math.sin(b))
    return d

SFUMATURE = ''.join('<linearGradient id="%s" x1="0" y1="0" x2="%s" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % x for x in [
    ('b', '0', '#3a63d6', '#0a1440'), ('o', '.35', '#ffe07a', '#ffb02e'), ('c', '.35', '#ff8a6b', '#d63f2a'), ('v', '.35', '#3fd0a6', '#0c7a66'), ('p', '.5', '#2f52b8', '#0a1440')])
def carta(gradi, colore, segno=''):
    return '<g transform="rotate(%d 256 470)"><rect x="158" y="112" width="196" height="276" rx="30" fill="url(#%s)"/>%s</g>' % (gradi, colore, segno)
DISEGNO = (
    carta(-21, 'c', '<g fill="#fff4e0"><circle cx="190" cy="146" r="11"/><circle cx="218" cy="174" r="11"/></g>')
    + carta(21, 'v', '<path d="M322 132l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#fff4e0"/>')
    + '<rect x="146" y="112" width="220" height="304" rx="36" fill="#060c2a" opacity=".38"/><rect x="152" y="98" width="208" height="296" rx="32" fill="url(#o)"/>'
    + '<rect x="166" y="112" width="180" height="268" rx="21" fill="none" stroke="#fff4d2" stroke-opacity=".75" stroke-width="5"/>'
    + '<g fill="url(#p)"><circle cx="256" cy="190" r="43"/><rect x="211" y="228" width="90" height="22" rx="11"/><path d="M236 248h40c0 42 18 64 38 86H198c20-22 38-44 38-86z"/><rect x="186" y="328" width="140" height="30" rx="15"/></g>'
    + '<path d="M229 178a30 30 0 0 1 22-19" fill="none" stroke="#a9c2ff" stroke-width="8" stroke-linecap="round" opacity=".85"/>')
def icona(raggio, scala=1):
    d = DISEGNO if scala == 1 else '<g transform="translate(%g %g) scale(%g)">%s</g>' % (256 * (1 - scala), 256 * (1 - scala), scala, DISEGNO)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>%s<clipPath id="q"><rect width="512" height="512" rx="%d"/></clipPath></defs>'
            '<g clip-path="url(#q)"><rect width="512" height="512" fill="url(#b)"/><path d="%s" fill="#fff" opacity=".07"/>%s</g></svg>') % (SFUMATURE, raggio, raggi(256, 300, 520, 14), d)

def scrivi(nome, dati):
    with open(os.path.join(DOVE, nome), 'wb') as f: f.write(dati)
    print(nome, len(dati) // 1024, 'KB')
scrivi('icon.svg', (icona(112) + '\n').encode())
with sync_playwright() as p:
    try: b = p.chromium.launch(channel='msedge')
    except Exception: b = p.chromium.launch()
    for nome, lato, svg in [('icon-192.png', 192, icona(112)), ('icon-512.png', 512, icona(112)), ('icon-180.png', 180, icona(0)), ('icon-maskable-512.png', 512, icona(0, .8))]:
        q = b.new_page(viewport={'width': lato, 'height': lato})
        q.set_content('<!doctype html><style>*{margin:0}svg{display:block;width:%dpx;height:%dpx}</style>%s' % (lato, lato, svg))
        scrivi(nome, q.screenshot(omit_background=True)); q.close()
    b.close()
