# Android acceptance sheet

Pending on physical devices. Record tester code, date, model, Android and WebView versions, build code, installation channel, observations and pass/fail per check. Use a spare device for destructive tests.

- [ ] Clean install via Play, confirm correct icon, no surprise prompts, readable splash, offline first launch and responsive Play button. An existing debug APK may block installation due to a different signature. Uninstalling erases its save.
- [ ] Try both landscape directions, cutout phone, small low-memory phone, tablet and split screen. Check edge controls with gesture and three-button navigation. Large screens can override landscape.
- [ ] Move both ways while jumping, punching, aerial kicking and dragging light. Confirm ground-only jump, projected hits on both sides, one hit per activation across lights, combos, dodge, blade, blast and shield cooldowns.
- [ ] Check enemy warning, shadow hit during jump, immunity, hearts, enemy death, coins, stage score, loss, replay, all five unlocks, boss and victory.
- [ ] Toggle music, effects and handedness. Pause and resume. Press Back in a menu, game, pause and Home. Test call, notification, Home, lock, unlock and audio focus loss. Check silence in background, no unrequested resume or stuck touches.
- [ ] With airplane mode on, restart after force stop. Check banked scores, upgrades and preferences. Cancel reset, then confirm reset on a disposable save. Open and scroll the privacy notice.
- [ ] Repeat levels and return Home 20 times. Profile memory, dropped frames and battery over 30 minutes. Test under memory pressure and process recreation. Log crashes, hangs or lost state with steps and sanitized logs. Retest fixes before rollout.

For an authorized USB test device run `cd android && ./gradlew connectedDebugAndroidTest` on a separate debug install. This smoke test checks package identity only.
