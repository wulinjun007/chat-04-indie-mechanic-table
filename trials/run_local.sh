#!/bin/sh
# 本地起服务并跑 t1 + t5。用法：sh trials/run_local.sh [port]
cd "$(dirname "$0")" || exit 1
PORT=${1:-8735}
(cd .. && exec python3 -m http.server "$PORT" >/dev/null 2>&1) & SRV=$!
sleep 1
if [ -z "$CHROME" ]; then
  for p in \
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac-arm64/"Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing" \
    "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-linux*/chrome; do
    if [ -x "$p" ]; then CHROME="$p"; break; fi
  done
fi
export CHROME
BASE="http://127.0.0.1:$PORT/" OUT=t1_result.json node t1_app.mjs
BASE="http://127.0.0.1:$PORT/" OUT=t5_result.json node t5_page.mjs
kill $SRV 2>/dev/null
