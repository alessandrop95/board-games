# gioco: costellazioni
"""Costellazioni nel browser, tutti insieme in 2: Ale dà l’indizio, Bea trova una stella, poi il buco nero chiude la partita.
Serve: broker su 8897 (vedi tests/run.sh)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from tavolo import Tavolo
with Tavolo('costellazioni', 'cz') as T:
    A, B = T.A, T.B
    t('a squadre in 2 non si comincia', A.locator('[data-act=start]').is_disabled())
    T.opt('mode', 'coop'); T.start(); T.host("g.cap[0]=0;g.phase='clue';g.clue=null;g.until=0")
    T.submit(A, 'clue', 'due parole'); A.wait_for_timeout(500); t('l’indizio è una parola sola', T.js(A, 'G().phase') == 'clue')
    T.submit(A, 'clue', 'zanzibar'); T.wait(B, "G().phase === 'guess'"); t('l’indizio arriva a chi cerca', 'zanzibar' in B.inner_text('#gv-mid').lower())
    i = T.js(B, 'G().key.findIndex(function(k,i){return k===0&&!G().open[i]&&G().own[i]===0})')
    T.click(B, '[data-act=star][data-i="%d"]' % i); T.click(B, '[data-act=confirm]:not([disabled])'); T.wait(A, 'G().open[%d]' % i); t('la stella si accende per tutti', True)
    h = T.js(B, 'G().key.indexOf(E.HOLE)'); T.host("g.own[%d]=0;g.phase='guess';g.left=2;g.clue=g.clue||{t:'prova',n:1}" % h)
    T.wait(B, "G().phase === 'guess' && G().own[%d] === 0" % h); T.click(B, '[data-act=star][data-i="%d"]' % h); T.click(B, '[data-act=confirm]:not([disabled])')
    T.wait(A, "G().phase === 'over'"); t('il buco nero chiude la partita', T.js(A, 'G().why') == 'hole'); T.over()
    t('nessun errore nelle pagine', not T.errs, T.errs)
done()
