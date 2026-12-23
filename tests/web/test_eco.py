# gioco: eco
"""Senza eco nel browser: Ale ascolta e sceglie, Bea scrive un indizio, si controllano gli echi, Ale indovina.
Serve: broker su 8897 (vedi tests/run.sh)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from tavolo import Tavolo
with Tavolo('eco', 'se') as T:
    A, B = T.A, T.B
    t('in 2 non si comincia', A.locator('[data-act=start]').is_disabled())
    T.click(A, '[data-act=addbot]'); T.wait(B, 'App.doc.seats.length === 3'); T.start()
    T.host("g.who=0;g.phase='pick';g.clues=[];g.done=[];g.word=null;g.until=0"); T.click(A, '[data-act=pick][data-i="0"]'); T.wait(B, "G().phase === 'write'"); w = T.js(B, 'G().word')
    t('la parola la vede chi scrive, non chi ascolta', w.lower() in B.inner_text('#gv-mid').lower() and w.lower() not in A.inner_text('#gv-mid').lower())
    T.submit(B, 'clue', w); B.wait_for_timeout(500); t('la parola stessa non vale come indizio', T.js(B, 'G().clues.filter(function(c){return c.p===1}).length') == 0)
    T.submit(B, 'clue', 'zanzibar'); T.wait(A, 'G().clues.some(function(c){return c.p===1})')
    T.wait(A, "G().phase !== 'write' || G().clues.length >= 2")
    T.js(A, "Net.hostApply(function(c){var n=0;while(c.game.phase!=='guess'&&n++<4)E.forceNext(c.game,Date.now());return true})"); A.wait_for_selector('[data-form] input', timeout=20000)
    t('chi ascolta vede l’indizio', 'zanzibar' in A.inner_text('#gv-mid').lower())
    A.evaluate("(function(w){var f=document.querySelector('#gv-me [data-form]');f.querySelector('input').value=w;f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));})(%r)" % w)
    T.wait(B, "G().phase === 'reveal'"); t('indovinata', T.js(B, 'G().res') == 'ok')
    t('nessun errore nelle pagine', not T.errs, T.errs)
done()
