## 3. Game concept

Shadow Thief is a single-player 2D action-survival game where the player's shadow is both their weapon and their weakness.

The player controls a character inside a mysterious dark fantasy environment.

A movable light source generates the player's shadow.

The player must manipulate the light source to control the shadow's direction and length, protect the shadow from enemies and use the shadow to attack enemies.

Enemies cannot damage the player's physical body through direct contact. They can damage the player only by successfully attacking the player's shadow.

## 4. Core gameplay rules

- The player starts with three lives.
- The player can move left and right.
- The player can reposition the light source.
- The shadow extends in the opposite direction from the light source.
- Shadow length changes according to the relative positions of the player and light.
- Enemies continuously attempt to reach the player's shadow.
- A successful enemy attack on the shadow reduces one life.
- Add temporary damage immunity to prevent losing multiple lives immediately.
- The player can attack enemies using shadow abilities.
- Defeated enemies generate coins and score.
- The player wins a level by completing its objective.
- The game ends when all three lives are lost.
- Progress, coins, settings and high scores are saved locally.


## Campaign tuning

The forest, village, cave and castle require 3, 5, 7 and 10 defeats. The temple requires one Eclipse King defeat. Primary automatic lanterns allow a 130-unit horizontal correction. The secondary lantern in the cave is fixed. Both temple lights move, with player control on the primary.

A single attack hits each intersecting enemy once. Giants resist 20% damage. Stun pauses enemy actions, including committed attacks. Shrink scales projected length to a quarter before clamping. Additional powers unlock by level and each of three upgrade ranks costs three gold for a five percentage point cooldown reduction.

Survival pays 10 points per whole second. Dodge earns 20, defeat earns 50, clearing earns 100 and a flawless clear adds 200. Remaining drops are collected on victory. Defeat preserves picked-up gold. Early exits discard the attempt.

Punch reaches 92 world units on either side of the thief plus the full projected shadow. A single tap queues one punch. Holding repeats on cooldown. Each enemy takes damage once per activation.

## Jumping

Press W, ↑ or the on-screen Jump button while standing on the bridge. Release and press again after landing for another jump. Holding never repeats and airborne presses are discarded. Walking and all shadow powers remain available during flight. The placeholder character stretches on ascent, tilts forward on descent and compresses briefly on landing.

The initial vertical velocity is −510 logical pixels per second and gravity is 950 pixels per second squared. The shadow's feet shift away from each light as the thief rises. Its silhouette lengthens up to the projection limit and stays on the bridge. Landing restores the normal projection. Jumping can move a shadow out of a committed strike, but any shadow still overlapping the strike takes normal damage.
