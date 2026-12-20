# Phase 14 complete — playable web campaign

All 14 phases are implemented. Run npm ci and npm run dev, or follow README.md for offline production play.

## Animation-driven combat and Android 1.2

Implemented a shared articulated rig, projected joints, attack timing, hit zones, single-hit tracking, buffered combinations, airborne kicks, movement, dodge, recoil, enemy slams and terminal poses. The optional hero sheet uses the simulation clock. Existing power unlocks remain in place. See [combat timing](GAME_DESIGN.md#combat-animation-and-timing).

The signed debug APK ShadowThief-1.2.apk matches the previous certificate. Native assets synced for both platforms. No physical device or iOS compilation test was performed. All 38 Vitest tests, the production build and both Chrome suites passed on the final run. The combined browser test previously timed out on portrait rotation. It passed after waiting for the remounted canvas and polling layout independently of animation frames. Check real phone rotation and tune timing on devices before release. Production JavaScript is 1.67 MB (402 kB gzip), above Vite's warning threshold.

## Jumping extension complete

JumpSystem uses Phaser Arcade floor contacts and gravity, with launch speed and gravity in gameConstants.js. InputSystem and GameControls support W, Up Arrow and a multi-touch Jump button. GameScene animates a separate rig for rise, fall and landing. Run passes altitude to shadowMath for each light. Enemy AI and damage continue to use the rendered ground polygons. Shield and Punch follow the airborne thief.

New tests cover grounded launch, midair rejection, landing, both projection directions, concurrent combat and damage from a second shadow. Chrome passed keyboard and simulated multi-touch checks with movement, Jump, Punch and Shield. Physical devices remain unverified.

## Latest verification

All 38 Vitest tests passed, including five simulated campaign victories. Production build passed with a 1.67 MB JavaScript chunk warning (402 kB gzip). Chrome desktop and emulated mobile tests passed offline reload, controls, pause on blur, restart and resize without console errors. Desktop verified defeat and saved records. Mobile exercised simultaneous movement and shield input. The offline cache lookup and rapid resume/blur race found in the first browser checks were corrected.

## Limitations and next steps

No known blocking gameplay bugs. Portrait letterboxes and controls are intended for landscape. Artwork, audio and balance are provisional. Test real devices, Safari and sustained frame rates before release. Native packaging, store release and final artwork remain future work. No external publication was performed.

## Phase history

React and Vite host Phaser 3 with a 1280 × 720 FIT canvas, boot and texture generation scenes, Arcade Physics landing, procedural night forest, bridge and hooded character. The game loop animates embers. React pause and resume use a scoped event bus with scene teardown. Deferred mounting avoids allocating a game for React StrictMode's provisional effect.

- Phase 2 — Movement and pointer input in InputSystem, Run and GameControls. Vitest and production build passed.

- Phase 2 — Connected movement buttons in App. Vitest and production build passed.

- Phase 3 — Projected polygons in shadowMath and GameScene. Vitest and production build passed.

- Phase 4 — LightSource and lantern dragging. Vitest and production build passed.

- Phase 5 — Enemy state machine, targeting and warning indicators. Vitest and production build passed.

- Phase 6 — Health, strip collision and restart. Vitest and production build passed.

- Phase 7 — Combat timers, hit tracking and shield in CombatSystem. Vitest and production build passed.

- Phase 8 — Scoring, pickups, bonus and playable prototype in Run. Vitest and production build passed.

- Phase 9 — Level configuration, waves, Eclipse King and six additional powers. Vitest and production build passed.

- Phase 10 — Menus, controls, HUD and session navigation in React. Vitest and production build passed.

- Phase 11 — Procedural environments, enemy forms and asset manifest. Vitest and production build passed.

- Phase 12 — Versioned StorageService, settings, reset and Web Audio. Vitest and production build passed.

- Phase 13 — Offline worker, mobile safe areas, lifecycle and Capacitor configuration. Vitest and production build passed.

- Phase 14 — 17 Vitest tests including campaign simulations and Chrome desktop and touch checks. Vitest and production build passed.

## Punch correction
Out-of-range Punch no longer spends cooldown. Holding fires on contact. The HUD shows range and damage. Enemy approach distance respects body width. All 18 tests and build passed. Chrome verified 20 damage via Space and touch. Mobile portrait resizing failed intermittently in combined browser runs and passed at 390 × 219 in a separate mobile run.

## Single-tap Punch
An early tap queues one strike until shadow contact and cooldown allow it. Holding repeats. The HUD shows remaining target HP and the scene draws an impact burst. All 19 tests and production build passed. Chrome desktop and emulated touch both verified that one early tap reduces the first Hunter from 60 to 40 HP. The combined resize check also passed this run.

## Two-sided Punch
Punch now covers 92 logical pixels on each side plus projected shadow reach. The thief faces the first target and mirrored fists show each impact. All 22 tests and production build passed. Chrome verified the 60 to 40 HP change on successive right and left Hunters and both impact frames. Physical mobile testing remains pending.

## Developer documentation

Added the separate [codebase guide](CODEBASE.md) and inline comments. No gameplay logic changed. All 26 Vitest tests, the production build and Chrome desktop and simulated touch checks passed. The existing Vite bundle size warning remains.

## iOS project

Capacitor 7 with Swift Package Manager generated ios/App/App.xcodeproj. Production assets synced and matched dist. Landscape orientation and full screen configured. All 26 web tests, production build, desktop and touch Chrome checks, Swift syntax parsing and plist checks passed. The simulator build stopped at xcodebuild because full Xcode and the iOS SDK are missing. Native runtime, signing and IPA export remain unverified. See [iOS build steps](../ios/BUILD.md).

## Android test APK

ShadowThief-debug.apk version 1.0 built successfully with Capacitor 7, Gradle 8.11.1 and Java 21. Package com.shadowthief.game targets SDK 35 with minimum SDK 23. APK v1 and v2 signatures verified and the bundled production assets matched dist byte for byte. All 26 unit tests and Chrome desktop and touch checks passed. Physical installation and Android WebView gameplay still need validation. See [Android instructions](ANDROID.md).

## Fullscreen landscape update

Android 1.1 uses the previous debug signing certificate. Phaser EXPAND centers the 1280 × 720 playfield and extends scenery to the viewport edges. Drag input uses camera world coordinates. All 26 unit tests, desktop and emulated mobile browser checks, production build and APK verification passed. Physical device testing remains pending. iOS assets synced without native compilation.

## Dark shadow palette

The web renderer uses a near-black silhouette and keeps the gold active attack outline. All 38 tests and the production build passed. Visually checked in mobile Chrome emulation. Existing APK 1.2 predates the palette change.
