# Runtime

Vite builds relative paths for static hosting and future Capacitor webDir dist. React mounts the game in a dedicated DOM node. A per-game event bus carries pause requests and scene state. Boot sets up the viewport background. Preload generates textures locally. GameScene owns Arcade bodies and animation. Phaser FIT centers the 1280 × 720 world without stretching. Keep input in world coordinates.

Gameplay modules use pure projection and collision helpers, scene-owned systems and a versioned LocalStorage service. Keep the frame loop outside React.

## Implemented systems

Run advances in seconds using a capped frame delta. Each session gets its own event bus and Phaser game. InputSystem buffers short presses and tracks held inputs by keyboard code or pointer ID. GameScene pauses synchronously on blur and document visibility changes. React receives snapshots at roughly 10 Hz and on finish.

LightSource supplies fixed, draggable or sinusoidal positions. shadowMath projects floor silhouettes using horizontal distance times hero height divided by the excess light height. A vertical attack strip spans the full ground lane, so testing interval overlap with the connected polygon's horizontal extent is exact for this model. Enemy locks aim at windup and tests the current shadow at impact. CombatSystem tracks hit identities per activation.

StorageService migrates legacy fields to v2 and validates bounds. The production worker caches only bundled files and entry URLs. Vite preview can vary responses by Origin so local precached matches ignore Vary. Capacitor configuration targets dist. The app ID is provisional. The [iOS project](../ios/BUILD.md) uses Capacitor 7 and Swift Package Manager. Native compilation and signing are pending.

## Shared animation clock

GameScene supplies the jump phase and altitude to Run.step. AnimationSystem.locomotion selects grounded movement and dodge. CombatSystem advances one attack clock, consumes a buffered follow-up after recovery, and calls AnimationSystem.sample. A sample includes name, phase, normalized phase progress, normalized clip frame and facing. Hurt cancels attack and dodge. Death and victory freeze Run and advance only the presentation clock for 1.1 seconds before the finish event.

The procedural rig in src/game/art/rig.js interpolates foot-relative joint coordinates. Indices 0–9 describe hips, neck, arms and legs. The hood and scarf use 10–12. Blade adds sword tip 13. projectPose transforms each sample once per light. The original polygon remains the vulnerable ground lane. Attack zones combine its projected endpoints, the striking hand, foot or weapon and the configured extension. Punch also extends on both sides of the projected feet. The gold polygons drawn by fighter.js are the same ground intervals tested against enemy widths. Hit identities reset only when starting another damaging action or interrupting combat.

Enemy.step locks aim at wind-up, signals one strike during ATTACK and then recovers. Flash pauses the enemy clock. Enemy art uses the same wind-up, active and recovery timers as the simulation. The gameplay scene reuses Phaser Graphics objects.

## Sprite replacement

Set fighterSheets.hero.url in src/game/art/manifest.js to a bundled sheet. Pack rows in the declared clip order using the configured frame dimensions and foot origin. PreloadScene loads that sheet when a URL is supplied. sheetFrame selects the frame using normalized simulation time. The rig continues to drive shadow motion and hit geometry. Match the sheet poses to the rig, especially full extension during active frames. Enemy sheet frame counts are planning metadata. Enemy rendering remains procedural in art/enemy.js.
