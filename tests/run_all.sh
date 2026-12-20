#!/usr/bin/env bash
# Roda todos os testes do Viazza. Uso: bash tests/run_all.sh
set -e
cd "$(dirname "$0")/.."
for f in js/viazza.js js/voucher.js sw.js; do node --check "$f"; done
node -e "new Function(require('fs').readFileSync('apps-script/Code.gs','utf8'))"
node tests/voucher.test.cjs
node tests/regras.test.cjs
node tests/gas.test.cjs
python3 tests/e2e.py
