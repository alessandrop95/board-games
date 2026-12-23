"""Due telefoni simulati (Ale ospita, Bea entra con il codice) per le prove nel browser dei giochi con il tavolo comune
(src/shared/tavolo.js). Serve: broker su 8897 (vedi tests/run.sh)."""
import json
from playwright.sync_api import sync_playwright


class Tavolo:
    def __init__(self, game, key):
        self.url = 'http://localhost:8897/%s/?broker=ws://localhost:8897/' % game; self.key = key; self.errs = []

    def __enter__(self):
        self.pw = sync_playwright().start(); self.br = self.pw.chromium.launch()
        self.A = self.phone('Ale'); self.A.goto(self.url); self.A.wait_for_timeout(800)
        self.A.click('[data-act=create]'); self.wait(self.A, 'App.doc && App.doc.code')
        self.B = self.phone('Bea'); self.B.goto(self.url + '&t=' + self.js(self.A, 'App.code')); self.wait(self.B, 'App.doc && App.doc.seats.length === 2')
        self.wait(self.A, 'App.doc.seats.length === 2')
        return self

    def __exit__(self, *a):
        self.br.close(); self.pw.stop()

    def phone(self, nick):
        c = self.br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        c.add_init_script("try{localStorage.setItem('pp-nick',%s);localStorage.setItem('%s-intro-done','1')}catch(e){}" % (json.dumps(nick), self.key))
        pg = c.new_page(); pg.on('pageerror', lambda e: self.errs.append(nick + ': ' + str(e)))
        return pg

    def js(self, P, s): return P.evaluate(s)
    def wait(self, P, cond): P.wait_for_function(cond, timeout=20000)
    def click(self, P, sel):
        P.wait_for_selector(sel, timeout=20000)
        P.evaluate("(function(){document.querySelector(%s).dispatchEvent(new MouseEvent('click',{bubbles:true}));})()" % json.dumps(sel))

    def host(self, code): self.js(self.A, "Net.hostApply(function(cur){var g=cur.game;%s;g.seq++;g.turnN++;return true})" % code)
    def submit(self, P, form, text):
        P.wait_for_selector('[data-form=%s] input' % form, timeout=20000)
        P.evaluate("(function(w){var f=document.querySelector('[data-form=%s]');f.querySelector('input').value=w;f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));})(%s)" % (form, json.dumps(text)))

    def opt(self, k, v): self.A.select_option('#opt-' + k, v); self.wait(self.B, "String(App.doc.opts.%s) === '%s'" % (k, v))
    def start(self): self.click(self.A, '[data-act=start]'); [self.wait(P, 'G() && G().phase') for P in (self.A, self.B)]
    def over(self): self.A.wait_for_selector('.over', timeout=30000)
