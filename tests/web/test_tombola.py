# gioco: tombola
"""Tombola nel browser: numeri veri scelti dall’host, annulla, segno sulle cartelle, finale con le monete finte; premi in euro.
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
# ---------- premi in euro ----------
with Tavolo('tombola', 'to') as T:
    A, B = T.A, T.B
    T.opt('mode', 'real'); T.opt('play', 'easy'); T.js(A, "send({ t: 'opt', money: 'euro' })"); A.wait_for_selector('#opt-price', timeout=10000)
    A.fill('#opt-price', '1,5'); T.js(A, "Net.hostApply(function (d) { d.nota = 1; return true; })"); A.wait_for_timeout(400)
    t('il prezzo che si sta scrivendo non si perde se il tavolo cambia', A.input_value('#opt-price') == '1,5')
    A.press('#opt-price', 'Enter'); T.wait(B, 'App.doc.opts.price === 150')
    B.wait_for_function("/6 €/.test(document.querySelector('.eur').innerText)", timeout=10000)
    s = B.inner_text('.eur'); t('tutti vedono quanto si raccoglie e i premi', '4 cartelle × 1,50 € = 6 €' in s and '1,80 €' in s, s)
    A.fill('#opt-price', 'boh'); A.press('#opt-price', 'Enter'); A.wait_for_timeout(500)
    t('un prezzo senza senso non passa', T.js(A, 'App.doc.opts.price') == 150 and A.input_value('#opt-price') == '1,50')
    T.start(); t('in partita i premi sono in euro', '€' in B.inner_text('.prz'), B.inner_text('.prz'))
    T.js(A, "Net.hostApply(function(c){for(var n=1;n<=90&&c.game.phase!=='over';n++) E.act(c.game,0,{a:'draw',n:n},Date.now(),true);return true})")
    T.wait(B, "G().phase === 'over'"); T.click(A, '[data-act=showover]'); T.over(); s = A.inner_text('.over')
    t('alla fine: pagato, vinto e saldo', 'Saldo' in s.replace('SALDO', 'Saldo') and 'Raccolti 6 €' in s, s)
    t('i premi pagati sono i soldi raccolti', T.js(A, 'G().final.money.reduce(function (a, m) { return a + m.win; }, 0)') == 600)
    A.screenshot(path=os.path.join(os.environ.get('OUT', '/tmp'), 'tombola-euro.png'))
    t('nessun errore nelle pagine (euro)', not T.errs, T.errs)
done()
