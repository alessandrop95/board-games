# gioco: emoji
"""Emoji in scena nel browser, modalità Concorso: Ale (host) e Bea più un giocatore automatico raccontano lo stesso
titolo con le emoji, consegnano, votano e vedono i punti. Poi una Raffica a squadre: titolo indovinato, titolo nuovo.
Serve: broker su 8897 (vedi tests/run.sh)."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'lib'))
from check import t, done
from playwright.sync_api import sync_playwright
U = 'http://localhost:8897/emoji/?broker=ws://localhost:8897/'
errs = []
with sync_playwright() as p:
    br = p.chromium.launch()
    def phone(nick):
        c = br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        c.add_init_script("try{localStorage.setItem('pp-nick',%s);localStorage.setItem('em-intro-done','1')}catch(e){}" % json.dumps(nick))
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(nick + ': ' + str(e)))
        return pg
    def js(P, s): return P.evaluate(s)
    def click(P, sel): P.evaluate("(function(){var e=document.querySelector(%s); if(!e) throw new Error('manca '+%s); e.dispatchEvent(new MouseEvent('click',{bubbles:true}));})()" % (json.dumps(sel), json.dumps(sel)))
    def host(P, code): js(P, "Net.hostApply(function(cur){var g=cur.game;%s;g.seq++;return true})" % code)
    def wait(P, cond): P.wait_for_function(cond, timeout=15000)

    A = phone('Ale'); A.goto(U); A.wait_for_timeout(800)
    A.click('[data-act=create]'); wait(A, 'App.doc && App.doc.code'); code = js(A, 'App.code')
    B = phone('Bea'); B.goto(U + '&t=' + code); wait(B, 'App.doc && App.doc.seats.length === 2')
    wait(A, 'App.doc.seats.length === 2'); click(A, '[data-act=addbot]'); wait(A, 'App.doc.seats.length === 3')
    t('a squadre in 3 non si comincia', A.locator('[data-act=start]').is_disabled())
    A.select_option('#opt-mode', 'gara'); wait(B, "App.doc.opts.mode === 'gara'")
    t('il concorso si gioca anche in 3', not A.locator('[data-act=start]').is_disabled() and 'Concorso' in B.inner_text('.lobby'))
    click(A, '[data-act=start]')
    for P in (A, B): P.wait_for_selector('[data-act=emo]', timeout=15000)
    ti = js(A, 'E.item(G())[0]')
    t('tutti vedono lo stesso titolo e hanno la tastiera', ti in A.inner_text('#gv-mid') and ti in B.inner_text('#gv-mid'))
    for P in (A, B): click(P, '.pad [data-act=emo]:nth-child(2)'); click(P, '.pad [data-act=emo]:nth-child(5)')
    click(A, '[data-act=undo]')
    t('le emoji restano sul proprio telefono finché si compone', A.locator('.clue .ce').count() == 1 and B.locator('.clue .ce').count() == 2)
    click(A, '[data-act=deliver]'); wait(A, 'G().comp[0].done'); click(B, '[data-act=deliver]')
    for P in (A, B): wait(P, "G().phase === 'vote' && document.querySelectorAll('.entry').length === 3")
    t('racconti senza nome; il proprio non si vota', A.locator('.entry:disabled').count() == 1 and 'Bea' not in A.inner_text('.entries'))
    click(A, '.entry[data-p="1"]'); click(B, '.entry[data-p="0"]'); wait(A, "G().phase === 'reveal'")
    t('un punto per ogni voto', js(A, 'G().res.gain[0] >= 1 && G().res.gain[1] >= 1') and 'Bea' in A.inner_text('.entries'))
    for _ in range(2):
        host(A, "g.players.forEach(function(P){P.bot=false}); g.until=Date.now()"); wait(A, "G().phase === 'compose'")
        host(A, "g.until=Date.now()"); wait(A, "G().phase === 'reveal'")
    host(A, "g.until=Date.now()"); A.wait_for_selector('.sh-over', timeout=15000)
    t('classifica finale con i premi', A.locator('.awards .aw').count() >= 1)

    # raffica a squadre
    click(A, '.sh-over [data-act=rematch]'); wait(A, "App.doc.phase === 'lobby'")
    A.select_option('#opt-mode', 'raffica'); wait(A, "App.doc.opts.mode === 'raffica'"); click(A, '[data-act=addbot]'); wait(A, 'App.doc.seats.length === 4')
    if js(A, 'App.doc.seats[1].team !== App.doc.seats[0].team'): click(A, '[data-act=team][data-uid="%s"]' % js(B, 'Net.uid')); wait(A, 'App.doc.seats[1].team === App.doc.seats[0].team')
    if js(A, 'App.doc.seats[2].team === App.doc.seats[0].team'): click(A, '[data-act=team][data-uid="%s"]' % js(A, 'App.doc.seats[2].uid')); wait(A, 'App.doc.seats[2].team !== App.doc.seats[0].team')
    if js(A, 'App.doc.seats[3].team === App.doc.seats[0].team'): click(A, '[data-act=team][data-uid="%s"]' % js(A, 'App.doc.seats[3].uid')); wait(A, 'App.doc.seats[3].team !== App.doc.seats[0].team')
    click(A, '[data-act=start]'); A.wait_for_selector('[data-act=pickc]', timeout=15000)
    click(A, '[data-act=pickc][data-i="0"]'); B.wait_for_selector('#gin', timeout=15000)
    t1 = js(B, 'E.item(G())[0]'); click(A, '.pad [data-act=emo]'); wait(B, 'G().clue.length === 1')
    B.evaluate("(function(w){document.getElementById('gin').value=w; document.getElementById('gform').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));})(%s)" % json.dumps(t1))
    wait(A, 'G().run.length === 1')
    t('raffica: indovinato un titolo ne arriva subito un altro', js(A, 'G().phase') == 'play' and js(A, 'E.item(G())[0]') != t1 and js(A, 'G().teams[G().players[0].team].total') == 1)
    t('nessun errore nelle pagine', not errs, errs)
    br.close()
done()
