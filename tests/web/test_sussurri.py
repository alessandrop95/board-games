# gioco: sussurri
"""Sussurri nel browser, una squadra sola in 2: Bea chiede, Ale (il fantasma) risponde, Bea lo ferma e scopre l’oggetto.
Serve: broker su 8897 (vedi tests/run.sh)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from tavolo import Tavolo
with Tavolo('sussurri', 'su') as T:
    A, B = T.A, T.B
    t('a squadre in 2 non si comincia', A.locator('[data-act=start]').is_disabled())
    T.opt('mode', 'coop'); T.start(); T.host("g.ghost[0]=0;g.phase='ask';g.until=0"); T.wait(B, 'G().ghost[0] === 0 && G().phase === "ask"'); o = T.js(A, 'G().obj')
    A.wait_for_selector('.obj', timeout=20000); t('l’oggetto lo vede solo il fantasma', o in A.inner_text('#gv-mid') and o not in B.inner_text('#gv-mid'))
    T.click(B, '[data-act=ask]'); T.wait(A, "G().phase === 'answer'"); T.submit(A, 'ans', 'legnoso'); T.wait(B, "G().phase === 'spell' && E.cur(G()).s >= 2")
    T.click(B, '[data-act=enough]'); T.wait(B, "G().phase === 'guess'"); t('fermato prima della fine', T.js(B, 'E.shown(E.cur(G())).length') < 7)
    T.submit(B, 'gs', o); T.wait(A, "G().phase === 'reveal'"); t('oggetto scoperto', T.js(A, 'G().pts[0]') == 1)
    t('nessun errore nelle pagine', not T.errs, T.errs)
done()
