# Shadow Thief codebase guide

Use this guide to trace a feature from input to rendering, decide where a change belongs, and choose tests for it. For controls, campaign objectives and player-facing rules, see the [game guide](SHADOW_THIEF.md).

## Start here

Use Node.js 22.12 or a compatible newer release and npm. From the repository root, run `npm ci` and `npm run dev`. Open the address printed by Vite. The game runs entirely in the browser.

For a first read, follow [App.jsx](../src/App.jsx) → [GameCanvas.jsx](../src/components/GameCanvas.jsx) → [GameScene.js](../src/game/scenes/GameScene.js) → [Run.js](../src/game/systems/Run.js). These files answer four questions in order. Which session is active? Who owns the renderer? What happens on a frame? Which rules change the outcome?

## Ownership and lifetime

| Owner | Holds | Lifetime |
|---|---|---|
| React App | Screen, settings, saved progress, current session and HUD snapshots | Browser page |
| GameCanvas | Phaser.Game instance, canvas parent and state subscription | One keyed mount |
| GameScene | Arcade bodies, input buffers, graphics, animation state and one Run | One scene |
| Run | Enemies, lights, shadows, combat timers, lives, rewards and result | One attempt |
| StorageService | Validation and serialization of the saved profile | Data persists on the same browser origin |

[main.jsx](../src/main.jsx) mounts React in StrictMode. App creates a session containing an ID and a fresh event bus. Starting a level, restarting or returning home replaces both. GameCanvas defers creation by one animation frame so the temporary development mount can cancel it. Cleanup removes its subscription and destroys the Phaser game.

[gameConfig.js](../src/game/config/gameConfig.js) registers the bus before boot and sets Arcade gravity and EXPAND scaling. [BootScene](../src/game/scenes/BootScene.js) starts [PreloadScene](../src/game/scenes/PreloadScene.js), which generates local textures and starts GameScene. A session with no level renders the menu backdrop and skips gameplay input. The menu screens share that backdrop.

## React and Phaser messages

[EventBus.js](../src/game/EventBus.js) wraps a session-local EventTarget. Dispatch is synchronous. The return value from `bus.on(name, callback)` removes that listener. React effects return this disposer. GameScene releases window, document and bus listeners on shutdown or destruction.

| Event | Sender → receiver | Payload and use |
|---|---|---|
| `control` | GameControls → InputSystem | `[pointerId, action]` starts a hold. `[pointerId]` releases it. |
| `toggle` | UI, keyboard or focus handler → GameScene | Empty toggles pause. `'pause'` requests pause without resuming an already paused scene. |
| `state` | GameScene → GameCanvas → App | `running`, `paused`, `lost` or `won`. React sets `loading` before a new session. |
| `hud` | GameScene → App | Snapshot of time, jump phase, lives, score, coins, kills, Punch feedback and ability timers. |
| `sound` | GameScene → App | Tone frequency in hertz. App checks sound preferences. |
| `finish` | GameScene → App | The completed Run. App reads result, score and coins and merges them into the profile. |

The bus also carries `level`, `unlocked` and `upgrades` as startup fields. They are read when constructing Run. Level numbers start at 1, while configuration and record arrays start at 0. A replay can have a higher unlock level than the chosen stage.

## Trace one frame

1. [InputSystem](../src/game/systems/InputSystem.js) records held actions by keyboard code or pointer ID. The separate pressed set retains short taps. [GameControls](../src/components/GameControls.jsx) captures each pointer independently. Phaser handles lantern dragging in world coordinates.
2. GameScene merges held and pressed actions. [JumpSystem](../src/game/systems/JumpSystem.js) reads only a new Jump press and checks the resolved Arcade floor contact. The scene clears presses after that check. It caps the simulation delta at 50 milliseconds and converts it to seconds.
3. `Run.step(dt, keys, altitude)` advances horizontal position and survival time, spawns eligible enemies, moves lights and computes one polygon per active light. Altitude is the distance from the physics body's feet to the bridge. It defaults to zero for ground-only tests.
4. [CombatSystem](../src/game/systems/CombatSystem.js) updates cooldowns and active durations, accepts attacks and resolves damage. Run rewards and removes defeated enemies, collects coins and checks for victory. Surviving enemies then advance unless Flash suspends their timers.
5. GameScene sends sound and result events, publishes the HUD about ten times per second and draws the frame. A terminal result forces a final HUD update. React renders the surrounding controls and result panel.

**Ordering matters.** Freeze and Shrink affect light movement and projection on the next simulation step because projection precedes combat. Shield and Flash can prevent an enemy strike on the activation frame because enemies advance after combat. Freeze stops the separate light clock, preventing a jump in automatic lantern position when it expires.

## Geometry and damage

World coordinates use a 1280 × 720 canvas. X increases rightward, Y increases downward and the bridge surface is at Y = 550. Use [gameConstants.js](../src/game/config/gameConstants.js) for gravity, speed, jump velocity, projection limits, immunity and rewards.

- [LightSource](../src/game/entities/LightSource.js) accepts `(x, type, y)`. Only the primary light receives controls. An automatic light combines a sinusoidal path with a limited player offset.
- [shadowMath](../src/game/utils/shadowMath.js) projects the feet away from the lantern, limits the offset near edges and clamps the silhouette length. All vertices remain in the bridge lane. Invalid inputs return an empty polygon.
- [The target helper in Enemy.js](../src/game/entities/Enemy.js) treats vertices 0 and 5 as the near and far ends. Preserve those indices when changing the silhouette or update the targeting helper and tests together.
- [collisionUtils](../src/game/utils/collisionUtils.js) compares horizontal intervals. This is exact for a connected polygon and a vertical attack strip spanning the full lane. A future attack with limited depth would need a two-dimensional intersection test.

### Follow a Hunter strike

The enemy transitions through SPAWN, IDLE and CHASE_SHADOW. It selects the nearest reachable shadow point and stores it in `aim` when PREPARE_ATTACK starts. The warning stays fixed. ATTACK signals Run once, then switches to RECOVER after the active interval. `Run.strike` checks all current shadows against that strip. A miss earns dodge points. Shield or immunity blocks an overlapping strike. Otherwise one life is lost. Body contact alone never enters this damage path.

### Follow a Punch

A fresh press queues one strike. Holding the control permits repeats on cooldown. The reach check combines a short range on both sides of the projected feet with every active shadow. The hit set tracks enemy objects for one activation so overlapping shadows cannot double damage. Impact positions are recorded before knockback. [fighter.js](../src/game/art/fighter.js) draws the body, mirrored pose, projected joints and attack zones from [AnimationSystem](../src/game/systems/AnimationSystem.js) and [rig.js](../src/game/art/rig.js). The HUD reports the most recent hit.

## Common changes

| Task | Files and checks |
|---|---|
| Tune a level | Edit [levelConfig.js](../src/game/config/levelConfig.js). The wave cycles until the goal is met. Limit caps simultaneous enemies. Verify the campaign simulations. |
| Add an enemy | Define stats in [enemies.js](../src/game/config/enemies.js), add the type to a wave and draw it in [enemy.js](../src/game/art/enemy.js). Check attack range, warning time and recovery. |
| Add a power | Set its ID, level, display key, duration and cooldown in [powers.js](../src/game/config/powers.js). Map the actual key code in InputSystem. Implement special effects in combat or Run and describe them in [Menu.jsx](../src/components/Menu.jsx). Check the full touch row at maximum unlocks. |
| Change jump feel | Tune gravity and launch velocity together. Keep [rig.js](../src/game/art/rig.js) separate from the Arcade collider. Check both landing and shadow position. |
| Replace art | Start with [manifest.js](../src/game/art/manifest.js) and [forest.js](../src/game/art/forest.js). The manifest describes assets. Preload currently paints the forest, bridge and thief. Dynamic effects are drawn separately. Preserve texture keys, dimensions and anchors. |
| Change layout | Edit [game.css](../src/styles/game.css) and React components. Verify safe areas, reversed controls and landscape sizing. Keep CSS dimensions out of world calculations. |

## Persistence, audio and offline behavior

[StorageService](../src/services/StorageService.js) reads and writes LocalStorage key `shadow-thief`. Schema version 2 accepts legacy score, coin and level names. Validation bounds progress, derives unlocked powers and sanitizes upgrade ranks. Add new persisted fields to the object returned by `validate` or they will disappear on save. Test missing, malformed and older profiles. A failed write returns false and App displays a warning.

App banks rewards on `finish`. A restart or exit before that event discards the current attempt. Settings and purchases update the profile immediately. [AudioService](../src/services/AudioService.js) starts Web Audio from a user gesture. The music effect returns a cleanup function that stops the interval on pause or unmount.

The [Vite plugin](../vite.config.js) emits the production service worker and versions its cache using the bundle filenames and HTML. Test offline loading from the root preview URL after worker activation. Query strings can change cache matches. The service worker cache and LocalStorage are independent. Avoid clearing site data while debugging an old bundle if you need to preserve progress.

## Verification workflow

Run these commands from the project root after installing dependencies.

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

With Chrome installed, run `node tests/browser.mjs` in a second terminal. The script targets port 4173 and uses isolated browser profiles.

| Test | Coverage |
|---|---|
| [foundation.test.js](../tests/foundation.test.js) | Session isolation, subscription cleanup and world dimensions |
| [run.test.js](../tests/run.test.js) | Movement bounds, projection, rewards, saves, restart and two-sided Punch |
| [jump.test.js](../tests/jump.test.js) | Floor checks, airborne projection, simultaneous movement and combat |
| [campaign.test.js](../tests/campaign.test.js) | Five simulated victories, targeting, cooldowns, damage and scoring |
| [browser.mjs](../tests/browser.mjs) | Production startup, offline reload, keyboard and touch input, pause, restart, persistence and resizing |

The browser suite uses Chrome touch emulation. Physical phones, Safari and native packaging require separate checks. [capacitor.config.json](../capacitor.config.json) points to the build output. The [iOS project](../ios/BUILD.md) uses Capacitor 7 and Swift Package Manager. Native compilation and signing are pending.
