# Runtime

Vite builds relative paths for static hosting and future Capacitor webDir dist. React mounts the game in a dedicated DOM node. A per-game event bus carries pause requests and scene state. Boot sets up the viewport background. Preload generates textures locally. GameScene owns Arcade bodies and animation. Phaser FIT centers the 1280 × 720 world without stretching. Keep input in world coordinates.

Gameplay modules use pure projection and collision helpers, scene-owned systems and a versioned LocalStorage service. Keep the frame loop outside React.

## Implemented systems

Run advances in seconds using a capped frame delta. Each session gets its own event bus and Phaser game. InputSystem buffers short presses and tracks held inputs by keyboard code or pointer ID. GameScene pauses synchronously on blur and document visibility changes. React receives snapshots at roughly 10 Hz and on finish.

LightSource supplies fixed, draggable or sinusoidal positions. shadowMath projects floor silhouettes using horizontal distance times hero height divided by the excess light height. A vertical attack strip spans the full ground lane, so testing interval overlap with the connected polygon's horizontal extent is exact for this model. Enemy locks aim at windup and tests the current shadow at impact. CombatSystem tracks hit identities per activation.

StorageService migrates legacy fields to v2 and validates bounds. The production worker caches only bundled files and entry URLs. Vite preview can vary responses by Origin so local precached matches ignore Vary. Capacitor configuration targets dist. The app ID is provisional. The [iOS project](../ios/BUILD.md) uses Capacitor 7 and Swift Package Manager. Native compilation and signing are pending.
