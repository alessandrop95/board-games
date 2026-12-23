# gioco: tombola
"""Tombola nel browser: numeri veri scelti dall’host, annulla, segno sulle cartelle, finale con le monete finte.
Serve: broker su 8897 (vedi tests/run.sh)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from tavolo import Tavolo
with Tavolo('tombola', 'to') as T:
    A, B = T.A, T.B
    T.opt('mode', 'real'); T.opt('play', 'easy'); T.start()
    t('solo l’host sceglie i numeri', B.locator('[data-act=realok]').count() == 0)
    T.click(A, '[data-act=realpick][data-n="47"]'); T.click(A, '[data-act=realok]'); T.wait(B, 'G().drawn.length === 1')
    t('il numero estratto davvero arriva a tutti', T.js(B, 'G().drawn[0]') == 47)
    T.click(A, '[data-act=undo]'); T.wait(B, 'G().drawn.length === 0'); t('un numero sbagliato si annulla', True)
    T.js(A, "Net.hostApply(function(c){for(var n=1;n<=90&&c.game.phase!=='over';n++) E.act(c.game,0,{a:'draw',n:n},Date.now(),true);return true})")
    T.wait(B, "G().phase === 'over'"); t('tutti i premi assegnati', T.js(B, 'G().awards.length') >= 5)
    T.click(A, '[data-act=showover]'); T.over(); t('finale con premi e monete finte', 'Tombola' in A.inner_text('.over') and 'Quaterna' in A.inner_text('.over'))
    t('nessun errore nelle pagine', not T.errs, T.errs)
done()
