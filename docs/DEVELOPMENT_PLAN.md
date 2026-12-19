## 6. Phase 1 — Project setup and game foundation

Implement:

- React and Vite project initialization.
- Phaser 3 integration.
- Landscape game canvas.
- Responsive canvas scaling.
- Phaser Arcade Physics.
- BootScene, PreloadScene and GameScene.
- React-to-Phaser event communication.
- Game lifecycle management.
- Temporary dark fantasy background.
- Ground platform.
- Placeholder player character.
- Game loop.
- Proper scene cleanup.

Use a logical game resolution of 1280 × 720 and scale it to the available screen.

Ensure React re-rendering does not create duplicate Phaser instances.

Acceptance criteria:

- Application starts successfully.
- Game canvas renders correctly.
- No console errors.
- Game works on desktop and mobile browsers.
- Production build succeeds.

## 7. Phase 2 — Player movement and input

Implement a player entity with:

- Position.
- Movement speed.
- Facing direction.
- Current state.
- Lives.
- Invulnerability state.
- Attack state.
- Shield state.

Desktop controls:

- A or Left Arrow: move left.
- D or Right Arrow: move right.
- Q: move light left.
- E: move light right.
- Space: shadow attack.
- F: shadow shield.
- Escape: pause.

Mobile controls:

- Left movement button.
- Right movement button.
- Shadow attack button.
- Shield button.
- Draggable light source.

Support simultaneous movement and attack input.

Prevent the player from moving outside the game world.

Use delta-time-aware movement or Phaser physics velocity.

Acceptance criteria:

- Smooth player movement.
- Correct movement boundaries.
- Keyboard and touch controls work.
- Input is cleared when the game loses focus.

## 8. Phase 3 — Dynamic shadow system

This is the most important feature of the game.

Implement a dynamic projected shadow using Phaser Graphics.

The shadow must update whenever:

- The player moves.
- The light source moves.
- The light source changes height.
- A shadow-related power-up is activated.

Requirements:

- Calculate the shadow direction from the light position relative to the player.
- Project the player's simplified silhouette onto the ground.
- Calculate shadow length using configurable projection geometry.
- Clamp shadow length to configurable minimum and maximum values.
- Prevent division-by-zero and invalid coordinates.
- Support light sources on either side of the player.
- Render the shadow as a polygon or equivalent geometric shape.
- Maintain separate collision geometry for the shadow.
- Ensure the rendered shadow and collision geometry match.
- Support multiple light sources in future levels.

Create pure JavaScript functions for shadow geometry calculations so they can be independently unit tested.

The shadow must not be implemented as a fixed decorative sprite.

Use a simplified ground-projection model for the MVP rather than a computationally expensive realistic lighting engine.

Acceptance criteria:

- Moving the light to the left creates a shadow to the right.
- Moving the light to the right creates a shadow to the left.
- Shadow length changes dynamically.
- Shadow updates smoothly.
- Collision geometry remains synchronized with rendering.
- No invalid geometry occurs when the light is directly above the player.

## 9. Phase 4 — Light source system

Create a LightSource entity.

Properties:

- Position.
- Height.
- Intensity.
- Radius.
- Movement speed.
- Light source type.
- Active state.

Implement:

- Draggable magical lantern.
- Keyboard-based light movement.
- Touch-based light movement.
- Light movement boundaries.
- Visual glow using procedural graphics.
- Communication with the ShadowSystem.
- Support for fixed, movable and automatic light sources.

Avoid conflicts between dragging the lantern and using movement or attack controls.

Acceptance criteria:

- The player can move the lantern independently.
- The shadow responds immediately.
- The lantern cannot leave its configured movement area.

## 10. Phase 5 — Enemy AI

Implement three enemy types.

### Shadow Hunter

- Standard movement speed.
- 60 HP.
- Approaches the player's shadow.
- Attacks when within range.

### Shadow Runner

- High movement speed.
- 40 HP.
- Quickly approaches the shadow.
- Short attack preparation time.

### Shadow Giant

- Slow movement speed.
- 150 HP.
- Longer attack preparation time.
- Greater resistance to damage.

Create a configurable enemy state machine:

- SPAWN
- IDLE
- CHASE_SHADOW
- PREPARE_ATTACK
- ATTACK
- RECOVER
- HURT
- DEAD

Enemy behaviour:

1. Spawn at a valid location.
2. Find a reachable point on the player's shadow.
3. Move towards that point.
4. Recalculate the target when the shadow changes.
5. Prepare an attack.
6. Check whether the shadow remains within attack range.
7. Apply damage only when the attack succeeds.
8. Enter recovery state.

Enemies must target the shadow rather than the player's physical body.

Add visual attack warnings so the player has time to react.

## 11. Phase 6 — Collision and health system

Implement collision detection between:

- Enemy attack and player shadow.
- Player shadow attack and enemy.
- Player and collectible coins.
- Player and world boundaries.
- Enemy and world boundaries.

Do not apply damage when an enemy overlaps only the player's physical body.

Use polygon intersection or suitable geometric collision detection for dynamic shadows.

Player health rules:

- Initial lives: 3.
- Successful enemy attack: lose one life.
- Temporary invulnerability after receiving damage: 1.5 seconds.
- Zero lives: trigger game over.

Prevent duplicate damage from the same attack.

Add a temporary flashing effect when the player receives damage.

## 12. Phase 7 — Shadow combat system

Implement the following abilities.

### Shadow Punch

- Damage: 20 HP.
- Cooldown: 3 seconds.
- Uses the player's shadow as an attack area.
- Damages enemies intersecting the active attack geometry.

### Shadow Shield

- Duration: 3 seconds.
- Cooldown: 10 seconds.
- Prevents enemy damage to the shadow while active.

Additional abilities for later implementation:

- Shadow Kick: 30 HP.
- Shadow Blade: 50 HP.
- Shadow Blast: 75 HP.
- Light Flash: temporarily stuns enemies.
- Shadow Shrink: temporarily reduces shadow length.
- Light Freeze: temporarily freezes light movement.

For the first playable version, implement Shadow Punch and Shadow Shield only.

Requirements:

- Configurable ability damage.
- Configurable cooldowns.
- Configurable attack duration.
- Visual attack effects.
- Cooldown indicators.
- Enemy knockback where appropriate.
- Enemy defeat handling.
- Prevent repeated damage to the same enemy from a single attack.
- Pause ability timers when gameplay is paused.

Keep ability logic separate from input and rendering.

## 13. Phase 8 — Scoring, coins and rewards

Implement configurable scoring rules:

- Survival: 10 points per second.
- Successful enemy dodge: 20 points.
- Enemy defeated: 50 points.
- Level completed: 100 points.
- Level completed without losing a life: 200 bonus points.
- Enemy defeated: spawn a collectible coin.

Define a successful dodge as avoiding a committed enemy attack that was targeting the shadow.

Implement:

- Current score.
- High score.
- Total collected coins.
- Enemies defeated.
- Level completion time.
- Bonus rewards.
- Coin collection.
- Persistent progression.

Prevent duplicate rewards and repeated scoring from the same event.

## 14. Phase 9 — Level system

Create five configuration-driven levels.

### Level 1 — The First Shadow

- Environment: Dark Forest.
- One movable lantern.
- Shadow Hunter enemies.
- Objective: defeat three enemies.
- Introduce movement, light control and attacks.

### Level 2 — Moving Light

- Environment: Haunted Village.
- Automatically moving light source with limited player control.
- Shadow Hunter and Shadow Runner enemies.
- Objective: defeat five enemies.

### Level 3 — Multiple Shadows

- Environment: Crystal Cave.
- Two light sources.
- Multiple dynamic shadows.
- Enemies can target either active shadow.
- Objective: defeat seven enemies.

### Level 4 — Shadow Hunters

- Environment: Ancient Castle.
- Multiple enemy types.
- Faster enemy spawning.
- Limited safe light positions.
- Objective: defeat ten enemies.

### Level 5 — Eclipse

- Environment: Eclipse Temple.
- Final boss called Eclipse King.
- Multiple light sources.
- Changing light positions.
- Telegraph-based boss attacks targeting the shadow.
- Objective: defeat the boss.

Store all level configurations separately from the gameplay implementation.

Implement level unlocking, restarting, completion and progression.

Treat enemy counts, damage values and difficulty settings as initial balancing parameters that can be changed after playtesting.

## 15. Phase 10 — Temporary UI implementation

Final UX designs are unavailable.

Create minimal, functional and responsive UI using React and CSS.

Required screens:

- Home.
- Level selection.
- Gameplay.
- Pause.
- Game over.
- Level completed.
- Settings.
- How to play.
- Shadow powers.

Gameplay HUD:

- Three hearts.
- Score.
- Coins.
- Current level.
- Remaining enemies.
- Pause button.
- Attack cooldown.
- Shield cooldown.

Use simple dark backgrounds, purple accents, golden light effects and readable text.

Do not spend excessive time on visual styling.

Keep UI components independent of the Phaser game logic.

Use CSS variables for colors, spacing, typography and button styles so final UX designs can be integrated later.

## 16. Phase 11 — Placeholder game assets

Create procedural placeholder graphics for:

- Main hero with a red scarf.
- Shadow Hunter.
- Shadow Runner.
- Shadow Giant.
- Eclipse King.
- Magical lantern.
- Coins.
- Hearts.
- Ground platform.
- Forest background.
- Attack effects.
- Shield effects.

Use Phaser Graphics or generated textures.

Create an asset manifest with stable asset keys.

The final artwork must be replaceable without changing gameplay systems.

Do not download copyrighted artwork or use external assets without appropriate commercial-use licenses.

Do not require external image URLs for gameplay.

## 17. Phase 12 — Game persistence

Use LocalStorage through a dedicated StorageService.

Save:

- Unlocked levels.
- Completed levels.
- High scores.
- Total coins.
- Unlocked abilities.
- Ability upgrades.
- Music preferences.
- Sound preferences.
- Control preferences.

Use a versioned save-data schema.

Handle:

- Missing saved data.
- Corrupted saved data.
- Default values.
- Save-data migrations.
- Reset progress.

Do not introduce a backend.

## 18. Phase 13 — Performance and mobile compatibility

Requirements:

- Target 60 FPS on capable devices.
- Support landscape orientation.
- Responsive canvas scaling.
- Support mobile touch input.
- Prevent unwanted browser scrolling during gameplay.
- Support mobile safe areas.
- Pause gameplay when the application becomes inactive.
- Resume safely.
- Avoid unnecessary React re-renders.
- Avoid creating new graphics objects every frame.
- Clean up event listeners and timers.
- Use object pooling where beneficial.
- Avoid memory leaks when restarting levels.

Prepare the project for future Capacitor integration.

Do not publish or configure paid developer accounts without explicit approval.

## 19. Phase 14 — Automated testing

Use Vitest for unit tests.

Test:

- Shadow direction calculations.
- Shadow length calculations.
- Shadow boundary conditions.
- Invalid light positions.
- Polygon collision calculations.
- Enemy attack targeting.
- Player damage immunity.
- Health reduction.
- Attack cooldowns.
- Shield protection.
- Score calculation.
- Coin collection.
- Level unlocking.
- Save-data validation.
- Game restart behaviour.

Also perform browser-based gameplay smoke testing when the environment supports it.

Run all tests and production builds before marking a phase complete.

Report any tests that could not be executed.

