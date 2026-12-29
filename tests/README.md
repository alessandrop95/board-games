# Prove automatiche

`bash tests/run.sh` fa girare tutto; su GitHub lo fa il workflow **Prove** dopo ogni ricostruzione dei giochi.
Su GitHub le prove girano divise in parti, tutte insieme (una ogni 5 minuti di lavoro, al massimo 6): `PARTE=2/6 bash tests/run.sh`
esegue la seconda di sei, `ELENCO=1 bash tests/run.sh` elenca le prove senza eseguirle. `durate.txt` dice quanto dura ognuna e serve
solo a dare alle parti lo stesso lavoro; una prova lunga che gira gioco per gioco si può affettare (`# a fette`, vedi `web/test_rematch.py`).

| Cartella | Cosa prova |
|---|---|
| `rules/` | regole dei giochi (una prova per regola: Ticket to Ride Italy, Catan, Machiavelli, Unlock!, Skyjo) e partite intere tra bot |
| `push/` | notifiche: cifratura e firma confrontate con le RFC, funzione `notify` con il database vero |
| `db/` | migrazioni Supabase: account, amici, notifiche, presenza, tavoli «solo amici», risultati, permessi |
| `web/` | partite vere nel browser (Playwright) con più telefoni simulati: tavoli e sessioni, uscita, account e inviti, notifiche, amici online, serie, statistiche, reazioni, partita guidata in tutti i giochi |
| `tools/` | broker MQTT locale (porta 8897, sito senza server) e Supabase simulato (porta 8898, sito con account) |

Servono PostgreSQL (variabili `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`), Node 22 e Python con Playwright.
Le schermate e i registri finiscono in `tests/.out/` (non salvati nel repository).
