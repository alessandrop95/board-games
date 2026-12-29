#!/usr/bin/env bash
# Prove del progetto: regole, notifiche, database e prove nel browser (Playwright).
# Uso: bash tests/run.sh                 → tutte le prove
#      bash tests/run.sh skyjo flip7     → solo le prove di quei giochi
#      bash tests/run.sh comuni          → solo le prove delle parti comuni (account, notifiche, sala d'attesa, rivincita…)
# (oppure la variabile GAMES con gli stessi nomi; «tutti» = tutto). Ogni prova nel browser dichiara il suo gioco
# nella prima riga («# gioco: skyjo»); senza dichiarazione conta tra le «comuni».
# Serve PostgreSQL (variabili PGHOST, PGPORT, PGUSER, PGPASSWORD; il database «bgtest» viene ricreato da zero),
# Node 22 e Python con Playwright (python -m playwright install chromium webkit).
set -u
cd "$(dirname "$0")/.."
export PGDATABASE=bgtest OUT="$PWD/tests/.out"
mkdir -p "$OUT"
SEL=" ${*:-${GAMES:-tutti}} "
want() { [[ "$SEL" == *" tutti "* || "$SEL" == *" $1 "* ]]; }
echo "Prove scelte:$SEL"
fail=0; summary=()
step() { local name="$1"; shift; echo "::group::$name"; if "$@"; then summary+=("OK  $name"); else summary+=("NO  $name"); fail=1; fi; echo "::endgroup::"; }
# prova di un gioco: parte solo se quel gioco è tra quelli scelti
gstep() { local g="$1"; shift; want "$g" && step "$@"; return 0; }
retry() { "$@" || { echo "Riprovo una volta (le prove nel browser dipendono dai tempi della rete)…"; "$@"; }; }

# database di prova: ruoli come su Supabase e tutte le migrazioni, da zero
psql -d postgres -qc "drop database if exists bgtest" -c "create database bgtest" || exit 1
psql -q -v ON_ERROR_STOP=1 -f tests/db/setup.sql || exit 1
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -f "$f" || { echo "Migrazione non riuscita: $f"; exit 1; }; done

gstep binari-italia "Regole di Ticket to Ride Italy" node tests/rules/binari.js
gstep binari-italia "Partite intere tra bot (Ticket to Ride Italy)" node tests/rules/binari_bots.js 6
gstep catan "Regole di Catan" node tests/rules/catan.js
gstep catan "Partite intere tra bot (Catan)" node tests/rules/catan_bots.js 20
gstep machiavelli "Regole di Machiavelli" node tests/rules/machiavelli.js
gstep machiavelli "Partite intere tra bot (Machiavelli)" node tests/rules/machiavelli_bots.js 15
gstep unlock "Regole e avventure di Unlock!" node tests/rules/unlock.js
gstep skyjo "Regole di Skyjo" node tests/rules/skyjo.js
gstep skyjo "Partite intere tra bot (Skyjo)" node tests/rules/skyjo_bots.js 10
gstep flip7 "Regole di Flip 7" node tests/rules/flip7.js
gstep flip7 "Partite intere tra bot (Flip 7)" node tests/rules/flip7_bots.js 10
gstep citadels "Regole di Citadels" node tests/rules/citadels.js
gstep citadels "Partite intere tra bot (Citadels)" node tests/rules/citadels_bots.js 10
gstep cabo "Regole di Cabo" node tests/rules/cabo.js
gstep cabo "Partite intere tra bot (Cabo)" node tests/rules/cabo_bots.js 10
gstep nograzie "Regole di No Grazie!" node tests/rules/nograzie.js
gstep nograzie "Partite intere tra bot (No Grazie!)" node tests/rules/nograzie_bots.js 20
gstep sushigo "Regole e partite tra bot di Sushi Go!" node tests/rules/sushigo.js 20
gstep prendi6 "Regole e partite tra bot di Prendi 6!" node tests/rules/prendi6.js 10
gstep presagio "Previsioni e partite tra bot di Wizard" node tests/rules/presagio.js 10
gstep nomicose "Regole e partite tra bot di Nomi, cose, città" node tests/rules/nomicose.js 10
gstep disegna "Regole e partite tra bot di Disegna e indovina" node tests/rules/disegna.js 10
gstep briscola "Regole e partite tra bot di Briscola" node tests/rules/briscola.js 10
gstep scopa "Regole e partite tra bot di Scopa" node tests/rules/scopa.js 10
gstep burraco "Regole e partite tra bot di Burraco" node tests/rules/burraco.js 10
gstep sintonia "Regole e partite tra bot di Sintonia" node tests/rules/sintonia.js 10
gstep fune "Regole e partite tra bot di Tiro alla fune" node tests/rules/fune.js 10
gstep conquista "Regole e partite tra bot di Conquista l’Italia" node tests/rules/conquista.js 10
gstep forziere "Regole e partite tra bot di Il Forziere Maledetto" node tests/rules/forziere.js 10
gstep miniera "Regole e partite tra bot di La Miniera" node tests/rules/miniera.js 10
gstep bugiardo "Regole e partite tra bot di Dadi del bugiardo" node tests/rules/bugiardo.js 10
gstep tressette "Regole e partite tra bot di Tressette" node tests/rules/tressette.js 10
gstep rischio "Regole e partite tra bot di Dadi e rischio" node tests/rules/rischio.js 10
gstep asta "Regole e partite tra bot di Asta lampo" node tests/rules/asta.js 10
gstep castelli "Regole e partite tra bot di Castelli di sabbia" node tests/rules/castelli.js 10
gstep porto "Regole e partite tra bot di Il Porto" node tests/rules/porto.js 10
gstep alveare "Regole e partite tra bot di Alveare" node tests/rules/alveare.js 10
gstep carovane "Regole e partite tra bot di Carovane" node tests/rules/carovane.js 10
gstep villaggio "Regole e partite tra bot di Villaggio" node tests/rules/villaggio.js 10
gstep rotte "Regole e partite tra bot di Rotte di vento" node tests/rules/rotte.js 10
gstep tombola "Regole e partite tra bot di Tombola" node tests/rules/tombola.js
gstep eco "Regole e partite tra bot di Senza eco" node tests/rules/eco.js
gstep costellazioni "Regole e partite tra bot di Costellazioni" node tests/rules/costellazioni.js
gstep sussurri "Regole e partite tra bot di Sussurri" node tests/rules/sussurri.js
gstep giradischi "Regole e partite tra bot di Giradischi" node tests/rules/giradischi.js
gstep vocabolario "Regole e partite tra bot di Vocabolario bugiardo" node tests/rules/vocabolario.js 10
gstep emoji "Regole e partite tra bot di Emoji in scena" node tests/rules/emoji.js 10
gstep polvere-e-piombo "Regole di Bang! con le espansioni" node tests/rules/pp_rules.js
gstep polvere-e-piombo "Partite intere tra bot (Bang!, tutte le combinazioni di espansioni)" node tests/rules/pp_bots.js
gstep comuni "Ripiego per iOS 15" node tests/rules/comuni_ios15.js
gstep comuni "Notifiche: cifratura e firma (RFC 8291/8292)" node tests/push/webpush.mjs
gstep comuni "Database" python3 tests/db/test_db.py
gstep comuni "Funzione notify" node --experimental-strip-types --no-warnings tests/push/notify.mjs

# server locali: broker MQTT + sito «senza server» su 8897, Supabase simulato + sito con account su 8898
node tests/tools/broker.js . 8897 > "$OUT/broker.log" 2>&1 & BR=$!
node --experimental-strip-types --no-warnings tests/tools/mock.mjs 8898 > "$OUT/mock.log" 2>&1 & MO=$!
trap 'kill $BR $MO 2>/dev/null' EXIT
for i in $(seq 1 60); do curl -sf localhost:8897/index.html >/dev/null && curl -sf localhost:8898/server.json >/dev/null && break; sleep 0.5; done

for f in tests/web/test_*.py; do
  g=$(head -3 "$f" | sed -n 's/^# gioco: *//p' | head -1); g=${g:-comuni}
  gstep "$g" "Browser: $(basename "$f" .py)" retry python3 "$f"
done

if [ ${#summary[@]} = 0 ]; then summary=("--  nessuna prova per:$SEL"); fi
echo; printf '%s\n' "${summary[@]}"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then { echo "### Prove ($SEL)"; printf -- '- %s\n' "${summary[@]}"; } >> "$GITHUB_STEP_SUMMARY"; fi
exit $fail
