# iDroid: iOS inside an Android app

https://github.com/tiann/iDroid (GPL-3.0). Checked at commit a3cceb6. It is a phone app, not a Claude skill.

It runs Apple's iOS on an Android phone as an ordinary app, with no root and no flashing. It is work in progress.

## Your phone needs

- An arm64 processor and Android 11 or later
- 6 GB of memory (8 GB is better)
- 50 GB of free space, and an 11 GB download from Apple
- A supported graphics chip: see `KNOWN-ISSUES.md` in the project

## Install

1. Get the latest `iDroid-*.apk` from https://github.com/tiann/iDroid/releases/latest. Use only this page.
2. Open it, choose iOS, and follow the setup. It checks your phone first.
3. The first start takes a few minutes at the Apple logo.

## Good to know

- App Store downloads are encrypted and will not run. Only unencrypted `.ipa` files do.
- The iOS software belongs to Apple, and following Apple's licence is up to you. Avoid your main Apple account.
- Not tried by us: the cloud computer Claude works on has a different kind of processor.
