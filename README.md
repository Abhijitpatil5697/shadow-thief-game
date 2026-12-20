# Shadow Thief — Steal Your Own Shadow

Your Shadow Is Your Weapon. Your Shadow Is Your Weakness.

Play five levels in landscape. Drag the lantern away from the enemy so your dark shadow reaches them. Lower the lantern to stretch it. Hold Punch to attack on cooldown. A red strip marks a committed strike. Get your shadow clear before the gold timer expires or activate Shield.

## Run

Use Node 22.12+ and npm. Run `npm ci` then `npm run dev`. Open the printed URL and choose Play. Use `npm test` for Vitest and `npm run build` for the production files in dist/. Run `npm run preview -- --host 127.0.0.1` to test locally.

Production caches the game after a successful first load on localhost or HTTPS. Reopen the same URL offline. Scores, gold and progression are saved in this browser on this origin when a run ends. Returning home early or restarting abandons the current run. Settings and upgrade purchases save immediately. Reset progress in Settings.

## Controls

| Action | Keyboard |
|---|---|
| Walk | A / D or left and right arrows |
| Jump | W / Up Arrow or tap Jump while grounded |
| Move primary lantern | Q / E or drag |
| Dodge | Shift or Dodge button |
| Punch / Shield | Space / F |
| Kick / Flash | Z / X |
| Blade / Shrink | C / V |
| Blast / Freeze | B / N |
| Pause or resume | Escape |

From level 2, tap Kick during Punch for a combo or while airborne for a jump kick. See [combat timing](docs/GAME_DESIGN.md#combat-animation-and-timing).

On touchscreens hold the on-screen arrows and powers. Drag the primary light to adjust its height. Settings can swap the controls. Later levels unlock additional abilities. Spend gold in Shadow powers to reduce cooldowns.

See the [codebase guide](docs/CODEBASE.md), [game guide](docs/SHADOW_THIEF.md), [game rules](docs/GAME_DESIGN.md), [technical design](docs/TECHNICAL_DESIGN.md), [development plan](docs/DEVELOPMENT_PLAN.md), [status](docs/IMPLEMENTATION_STATUS.md), [assets](docs/ASSET_REQUIREMENTS.md) and [testing](docs/TESTING.md).

## iOS

See [iOS build instructions](ios/BUILD.md). Run `npm run ios:sync` to update bundled assets or `npm run ios:build` for a simulator build with full Xcode.

## Android

[Install or rebuild the Android test APK](docs/ANDROID.md).

## Google Play candidate

ShadowForge Games · Android 1.0.0 (1) · com.shadowthief.game

Start with the [audit](docs/RELEASE_READINESS_REPORT.md), [checklist](docs/RELEASE_CHECKLIST.md) and [build guide](docs/ANDROID_RELEASE_GUIDE.md). Review the [store listing](release/play-store/store-listing.md), [privacy policy](docs/PRIVACY_POLICY.md), [Data Safety](docs/DATA_SAFETY.md), [closed test plan](docs/CLOSED_TESTING_GUIDE.md) and [publishing steps](docs/PLAY_STORE_PUBLISHING_GUIDE.md). Keep signing material and real tester details outside the repository.
