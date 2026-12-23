# gioco: giradischi
"""Giradischi nel browser con il DJ a turno: Bea fa la DJ, conferma titolo e artista, Ale mette il disco al posto giusto.
Serve: broker su 8897 (vedi tests/run.sh)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from tavolo import Tavolo
with Tavolo('giradischi', 'gd') as T:
    A, B = T.A, T.B
    T.start(); T.host("g.turn=0;g.dj=1;g.phase='place';g.until=0"); B.wait_for_selector('.lnk a', timeout=20000); ti = T.js(B, 'E.title(G().song)')
    t('titolo e collegamenti li vede solo il DJ', ti in B.inner_text('.sng') and ti not in A.inner_text('.sng') and A.locator('.lnk a').count() == 0 and B.locator('.lnk a').count() == 3)
    T.click(B, '[data-act=named]'); T.wait(A, 'G().players[0].tok === 3'); t('titolo e artista valgono un gettone', True)
    s = T.js(A, "(function(){var y=E.year(G().song),L=G().players[0].line,s=0;while(s<L.length&&E.year(L[s])<=y)s++;return s})()")
    T.click(A, '[data-act=slot][data-s="%d"]' % s); T.click(A, '[data-act=place]'); T.wait(B, "G().phase === 'reveal'")
    t('posto giusto: il disco resta ad Ale', T.js(B, 'G().good && G().players[0].line.length === 2')); T.click(B, '[data-act=oknext]'); T.wait(A, "G().phase === 'place' && G().turn === 1")
    t('il DJ cambia', T.js(A, 'G().dj') == 0); T.host("g.turn=0;g.start=1;g.last=true"); T.js(A, "Net.hostApply(function(c){E.forceNext(c.game,Date.now());return true})")
    T.wait(B, "G().phase === 'over'"); T.over(); t('nessun errore nelle pagine', not T.errs, T.errs)
done()
