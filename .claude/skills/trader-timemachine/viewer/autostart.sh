# Keep the ETHUSDT time machine running on an Android phone, so http://localhost:8080 works whenever you open it.
# Run once in Termux:  bash ~/my-project/.claude/skills/trader-timemachine/viewer/autostart.sh
# Needs the Termux:Boot app (same store as your Termux, e.g. F-Droid), opened once, for the start at phone boot.
V="$(cd "$(dirname "$0")" && pwd)"
START="curl -s -o /dev/null -m 2 http://localhost:8080 || (cd '$V' && git pull -q origin ccr-f1d8d311-36htsi; nohup python -m http.server 8080 --bind 127.0.0.1 >/dev/null 2>&1 &)"
mkdir -p ~/.termux/boot
printf '#!/data/data/com.termux/files/usr/bin/sh\ntermux-wake-lock\n%s\n' "$START" > ~/.termux/boot/eth-timemachine.sh
chmod +x ~/.termux/boot/eth-timemachine.sh
# also restart it whenever Termux opens, in case Android stopped it
grep -q eth-timemachine ~/.bashrc 2>/dev/null || printf '\n# eth-timemachine\n%s\n' "$START" >> ~/.bashrc
termux-wake-lock 2>/dev/null
sh -c "$START"
sleep 1
curl -s -o /dev/null -m 2 http://localhost:8080 && echo "Running: open http://localhost:8080 in Chrome (Add to Home screen for an icon)." || echo "Server did not start; check that python is installed (pkg install python)."
