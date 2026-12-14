# Live ETHUSDT time machine on an Android phone. In Termux: bash ~/my-project/.claude/skills/trader-timemachine/viewer/live.sh
# Termux can reach Binance; pages inside the Claude app can't, so the page is served here and opened in the browser.
cd "$(dirname "$0")" || exit 1
git pull -q origin ccr-f1d8d311-36htsi || echo "Could not update; starting the copy you have."
python -m http.server 8080 --bind 127.0.0.1 >/dev/null 2>&1 &
trap 'kill $!' EXIT
sleep 1
termux-open-url http://localhost:8080 2>/dev/null || am start -a android.intent.action.VIEW -d http://localhost:8080 >/dev/null 2>&1
echo "Serving http://localhost:8080 - keep Termux open while you watch. Ctrl+C to stop."
wait
