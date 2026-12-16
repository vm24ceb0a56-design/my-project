# An AI that uses your Android phone, for free, from the phone alone

Freefall (the "free Skydive") needs a computer. This is the phone version: you type a task, and an AI looks at the
screen, then taps, types and scrolls in your apps for you. You need no computer, no root and no money.

- **Tool:** android-agent, https://github.com/nebigoktug/android-agent (MIT licence). It runs inside Termux on the
  phone and controls the phone through Android's own Wireless debugging.
- **Brain:** Google Gemini on the free tier (a Google account, no card).
- Checked on 16 Dec 2026. It's an early project (v0.4, tested on a Xiaomi with Android 16), so expect rough edges.

## What you need
- An Android phone on **Android 11 or newer** (Wireless debugging appeared in Android 11).
- **Wi-Fi.** Wireless debugging only switches on while the phone is on a Wi-Fi network.
- About 300 MB of free space.

## 1. Install Termux from F-Droid
Get it from https://f-droid.org/packages/com.termux/ and **not** from the Play Store, because that version is outdated.
You don't need Ubuntu or proot: this runs in plain Termux.

## 2. Get a free Gemini key
1. Open https://aistudio.google.com on the phone and sign in with Google.
2. Tap **Get API key**, then **Create API key**. Copy it. Don't post it anywhere.

The free tier has daily limits (roughly a few hundred to ~1,500 requests a day on Flash models, check AI Studio's
rate-limit page). On the free tier Google may use what you send to improve its products, so the AI's view of your
screen goes to Google. Keep it away from private chats, banking and passwords.

## 3. Install the agent in Termux
```
pkg update && pkg upgrade -y
pkg install -y git python android-tools
git clone https://github.com/nebigoktug/android-agent
cd android-agent
python setup.py
```
`setup.py` walks you through connecting to the phone (step 4).

## 4. Let Termux control the phone (Wireless debugging)
1. Settings > About phone: tap **Build number** 7 times to turn on Developer options.
2. Settings > Developer options: turn on **Wireless debugging**.
3. Put Termux and Settings side by side (split screen). The pairing code disappears if you switch apps.
4. In Wireless debugging, tap **Pair device with pairing code**. Type the address and code it shows into `setup.py`.

After a restart, turn Wireless debugging on again. If the agent can't find the phone, run `python setup.py` again.

## 5. Test it without the AI first
```
python phone.py screen
python phone.py open youtube --fresh
```
`screen` prints what's on screen as a numbered list. If YouTube opens, the control part works.

## 6. Give it a task
```
pip install openai
export OPENAI_API_KEY=paste-your-gemini-key-here
python agent.py --provider openai --base-url https://generativelanguage.googleapis.com/v1beta/openai/ --model gemini-2.5-flash "turn on Bluetooth and tell me which devices are paired"
```
- If it complains about the key or the package, read the README's "Models" section: the variable name above is my
  best reading of it, not confirmed.
- **Voice:** there's no voice button. Tap the microphone on your keyboard (Gboard) and dictate the task in Termux.
- To keep the key after closing Termux: `echo 'export OPENAI_API_KEY=your-key' >> ~/.bashrc`

## Safety
- Start with harmless tasks (settings, opening apps, searching). Watch the first runs.
- Banking and other secure screens show up blank to it. That's Android protecting you, leave it that way.
- To stop it: press Ctrl+C in Termux (the keyboard's Ctrl key, then C), or turn off Wireless debugging.
- Turn Wireless debugging off when you're not using it.

## When a free key runs out
Make a key with another free provider (Groq or OpenRouter free models) and pass its `--base-url` and `--model`
instead. Later on a laptop, `freellmapi` can pool several free keys behind one address.
