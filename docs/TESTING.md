# Verification

1. Install with npm ci. Run npm test and npm run build.
2. With Google Chrome installed, run npm run preview -- --host 127.0.0.1 on port 4173.
3. In another terminal run node tests/browser.mjs. It uses isolated Chromium profiles, disconnects after worker activation, reloads offline and checks menu settings, controls, auto-pause, restart, a single canvas, portrait scaling and console errors. Desktop waits for defeat and checks saved scores. Mobile sends simultaneous touch points. Screenshots go to /tmp/home{true,false}.png and /tmp/game{true,false}.png.

Vitest runs gameplay without rendering. Campaign tests steer via the same keys and lantern coordinates as play. They verify a winning path on each level. They do not measure human difficulty. Further manual checks should include real iOS and Android landscape devices, background interruption, audio, orientation changes and sustained performance.

For animation combat, run node tests/combat-browser.mjs with the same preview server. It uses a disposable unlocked save to check all twelve touch controls fit and exercises dodge, airborne kick, slash, blast, shield and Punch into Kick. The Vitest combat suite checks phase timing, geometry, duplicate prevention, interruptions, enemy strikes, terminal states and sprite frame mapping.
