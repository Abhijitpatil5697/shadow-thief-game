# Shadow Thief — Steal Your Own Shadow

*Your Shadow Is Your Weapon. Your Shadow Is Your Weakness.*

Shadow Thief is a single-player, landscape survival game for desktop and mobile browsers. You control a thief on a bridge and move a lantern to aim your shadow. Enemies can walk through the thief without hurting you. **They take a heart only when a strike lands on your shadow.**

The playable web campaign has five levels. Defeat the Eclipse King to finish it.

[First fight](#your-first-fight) · [Controls](#controls) · [Powers](#shadow-powers) · [Campaign](#campaign) · [Rewards and saves](#rewards-and-saves) · [Setup](#run-the-game) · [Development](#development-reference) · [Testing](#testing-and-release-status)

## Your first fight

1. Choose **Play**. On a phone, rotate to landscape. You start with three hearts.
2. Watch the Hunter approach from the right. Keep the lantern to your left so the purple shadow stretches right. Drag the lantern lower to extend your reach.
3. Tap **Punch** or press **Space**. An early tap queues one punch. When the Hunter comes into range, the thief turns and strikes. The Hunter drops from 60 to 40 HP.
4. Hold Punch to repeat when the cooldown ends. Three punches defeat a full-health Hunter. Punch also reaches nearby enemies on either side, even behind you.
5. Watch for a red strip and a shrinking gold timer. The enemy has chosen where to strike. Move your shadow out of the strip or use **Shield** before the timer runs out.
6. Walk over the dropped coin. Defeat all three Hunters to clear the forest and unlock the village.

After losing a heart, the thief flashes and has 1.5 seconds of protection. Losing the last heart ends the attempt. **Restart** begins the current level again.

## Controls

| Action | Keyboard or mouse | Touch |
|---|---|---|
| Walk | A / D or ← / → | Hold a direction |
| Jump | W or ↑ | Tap Jump |
| Dodge | Shift | Tap Dodge |
| Move the primary lantern | Q / E horizontally, drag to change height | Drag the lantern |
| Use a power | Press its key from the table below | Tap or hold its button |
| Pause | Escape or the pause icon | Tap the pause icon |
| Resume | Escape or Resume | Tap Resume |

You can move, jump and attack together. Jump requires a fresh press while grounded. Holding Jump or tapping in midair will not launch another jump. The shadow stays on the bridge and shifts away from the light as you rise. Jumping can dodge a strike if the shadow moves clear. It gives no immunity.

Switching away pauses gameplay and cooldowns. In **Settings**, turn music and effects on or off, or select **Left-handed powers** to swap the control groups.

## Shadow powers

Powers become available when you unlock their level. Times below are in seconds before upgrades.

| Power | Level | Key | Effect | Active time | Cooldown |
|---|---:|---|---|---:|---:|
| Punch | 1 | Space | 20 damage at close range or through the shadow | 0.42 | 3 |
| Shield | 1 | F | Blocks damage to all shadows | 3 | 10 |
| Kick | 2 | Z | 30 damage | 0.45 | 4 |
| Flash | 2 | X | Stuns enemies and pauses their attack timers | 2 | 12 |
| Blade | 3 | C | 50 damage | 0.55 | 6 |
| Shrink | 3 | V | Scales projected length to one quarter before limits | 3 | 9 |
| Blast | 4 | B | 75 damage | 0.65 | 8 |
| Freeze | 5 | N | Stops lantern movement | 4 | 10 |

Each damaging move can hit several enemies, once each per activation. Kick, Blade and Blast require shadow overlap. Punch adds 92 world units of reach on both sides of the projected feet. **Hit now** means a target is in range. A countdown means the power is recharging.

Open **Shadow powers** from Home to buy upgrades. Each rank costs three gold and reduces the base cooldown by 5%, up to three ranks per power. A fully upgraded Shield recharges in 8.5 seconds.

## Campaign

Choose **Continue** to start the highest unlocked level or **Levels** to replay an earlier one. Each attempt starts with three hearts.

| Level | Location | Objective | What changes |
|---|---|---|---|
| 1 · The First Shadow | Dark Forest | Defeat 3 Hunters | One freely movable lantern |
| 2 · Moving Light | Haunted Village | Defeat 5 Hunters and Runners in total | A moving lantern allows limited corrections |
| 3 · Multiple Shadows | Crystal Cave | Defeat 7 Hunters and Runners in total | A fixed second light creates another vulnerable shadow |
| 4 · Shadow Hunters | Ancient Castle | Defeat 10 enemies | Giants join faster waves and lantern travel is restricted |
| 5 · Eclipse | Eclipse Temple | Defeat the Eclipse King | Two moving lights shift both shadows |

### Reading enemies

| Enemy | HP | Attack warning | Tactic |
|---|---:|---:|---|
| Hunter | 60 | 1.25 s | Practice moving the shadow after the warning appears. |
| Runner | 40 | 0.8 s | Keep Shield ready. Runners give the shortest warning. |
| Giant | 150 | 1.7 s | Allow extra hits for 20% damage resistance. Punch deals 16 damage. |
| Eclipse King | 300 | 1.1 s | Watch both shadows. Use Freeze to hold a favorable lantern position. |

An enemy chases the nearest point on an active shadow. Once the warning appears, the target stays fixed. At impact, **any** shadow overlapping the marked area can cost a heart. Moving one shadow away while leaving the other inside is still dangerous.

## Rewards and saves

| Event | Points |
|---|---:|
| Each full second survived | 10 |
| Move all shadows clear of a committed strike | 20 |
| Defeat an enemy | 50 |
| Complete a level | 100 |
| Complete it without losing a heart | 200 extra |

Each defeated enemy drops one coin. Victory collects remaining drops automatically. Defeat keeps coins already picked up. **Restarting or leaving for Home before the attempt ends discards that attempt’s rewards.**

The game saves overall and per-level high scores, gold, unlocked and completed levels, powers, upgrades and preferences locally. Settings and purchases save immediately. There is no account, database or cloud backup. Clearing site data or confirming **Settings → Reset progress** removes local progress.

### Common questions

- **Why did I lose a heart while jumping?** Check where the shadow landed when the timer expired. Shield protects it while you are airborne.
- **Why is Punch queued?** Move closer or put the lantern on the opposite side of the thief from the target. Wait for any remaining cooldown.
- **Where did my progress go?** Reopen the same address in the same browser profile. Changing the hostname, port or protocol creates a separate storage location.
- **Why is the phone view small?** Landscape fills the screen while keeping the playfield centered. Rotate the phone for larger controls.

## Run the game

Use Node.js 22.12 or a compatible newer version and npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To test on a phone over trusted Wi-Fi, run `npm run dev -- --host 0.0.0.0` and open the printed **Network** address on the phone. Stop the server with Ctrl+C when finished.

### Production and offline play

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Open [the local preview](http://127.0.0.1:4173/) while the server is running. Allow the first load to finish, then disconnect and reload the same address to test offline play. The production service worker caches bundled files on localhost, loopback or HTTPS. A development server reached over ordinary Wi-Fi HTTP does not provide this offline test.

## Development reference

React 18 handles menus, controls and the HUD. Phaser 3 runs the 1280 × 720 world, Arcade Physics and procedural rendering. Vite bundles the JavaScript and CSS into `dist/`. React Native is not part of the project.

| Change | Start here |
|---|---|
| React screens, HUD and session transitions | [App.jsx](../src/App.jsx), [components](../src/components/) |
| Game mount and teardown | [GameCanvas.jsx](../src/components/GameCanvas.jsx), [EventBus.js](../src/game/EventBus.js) |
| Scene lifecycle and rendering | [GameScene.js](../src/game/scenes/GameScene.js), [art](../src/game/art/) |
| Movement, jumping and combat | [Run.js](../src/game/systems/Run.js), [JumpSystem.js](../src/game/systems/JumpSystem.js), [CombatSystem.js](../src/game/systems/CombatSystem.js) |
| Shadow projection and collision | [shadowMath.js](../src/game/utils/shadowMath.js), [collisionUtils.js](../src/game/utils/collisionUtils.js) |
| Enemy behavior and lantern motion | [Enemy.js](../src/game/entities/Enemy.js), [LightSource.js](../src/game/entities/LightSource.js) |
| Physics, rewards, enemies, levels and powers | [Game configuration](../src/game/config/) |
| Save validation and audio | [StorageService.js](../src/services/StorageService.js), [AudioService.js](../src/services/AudioService.js) |

### Rules to preserve

- Arcade Physics owns vertical movement. Gravity is 950 pixels/s² and launch velocity is −510 pixels/s. The animated image is separate from the collider so landing compression cannot change ground contact.
- Use the same projected ground polygons for rendering, targeting and damage. Enemy strikes span the depth of the bridge lane, so horizontal interval overlap is sufficient for these connected polygons.
- Keep gameplay timers in the simulation. The HUD receives snapshots roughly ten times per second. Avoid driving physics from React renders.
- Save data uses the LocalStorage key `shadow-thief` and schema version 2. Validate incoming fields and migrate older saves before adding new progression data.

## Testing and release status

Run `npm test` for the Vitest suite. For browser checks, keep the production preview running on port 4173, install Google Chrome if needed, then run `node tests/browser.mjs` in a second terminal.

The jump build passed 26 automated tests, including simulated victories in all five levels. Chrome checks passed on desktop and with emulated touch input. The production build succeeded with a large JavaScript bundle warning.

The current deliverable is a playable web game. The artwork, animations and synthesized audio are provisional. Physical iOS and Android devices, Safari, sustained frame rates and human difficulty balancing still need testing. Capacitor configuration points to `dist/`. The [iOS project](../ios/BUILD.md) uses Capacitor 7 and Swift Package Manager. Native compilation and signing are pending.
