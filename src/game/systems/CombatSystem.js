import { powers } from '../config/powers'
import { overlaps } from '../utils/collisionUtils'
import { world } from '../config/gameConstants'
import { ai } from '../config/enemies'

export function combat(run, dt, keys) {
  // Buffer one tap. Holding repeats only while the control stays down.
  if (keys.has('punch') && !run.punchHeld) run.punchQueued = true
  run.punchHeld = keys.has('punch')
  const inReach = (e) => overlaps(run.shadows, e.x, e.size * 0.38)
  // Punch adds close reach on either side. Other damaging moves use only the shadow.
  const punchReach = (e) =>
    Math.abs(e.x - run.x) <= powers.punch.reach + e.size * 0.38 || inReach(e)
  run.punchReady = run.enemies.some(punchReach)
  for (const [key, power] of Object.entries(powers)) {
    if (power.level > run.unlocked) continue
    run.cool[key] = Math.max(0, (run.cool[key] || 0) - dt)
    run.active[key] = Math.max(0, (run.active[key] || 0) - dt)
    if (
      (keys.has(key) || (key === 'punch' && run.punchQueued)) &&
      !run.cool[key] &&
      (!power.damage || !run.active[run.move])
    ) {
      if (key === 'punch' && !run.punchReady) continue
      if (key === 'punch') {
        run.punchQueued = false
        run.impacts = []
      }
      run.cool[key] = power.cooldown * (1 - 0.05 * (run.upgrades[key] || 0))
      run.active[key] = power.duration
      if (power.damage) {
        // Track enemy identities for the entire activation, including hits from multiple shadows.
        run.hit.clear()
        run.move = key
      }
    }
  }
  run.shield = run.active.shield
  run.attack = run.active[run.move] || 0
  if (!run.attack) return
  const reaches = run.move === 'punch' ? punchReach : inReach
  for (const e of run.enemies) {
    if (run.hit.has(e) || !reaches(e)) continue
    run.hit.add(e)
    const damage = powers[run.move].damage * (1 - (e.resistance || 0))
    e.hp -= damage
    const side = Math.sign(e.x - run.x) || run.facing
    if (run.move === 'punch') {
      if (!run.impacts.length) run.facing = side
      // Capture the impact before knockback so the animated fist travels to the contact point.
      run.lastPunch = {
        side,
        start: run.time,
        damage,
        hp: Math.max(0, e.hp),
        max: e.max,
        x: e.x,
        y: world.floor - e.size / 2,
        until: run.time + 1,
      }
      run.impacts.push(run.lastPunch)
    }
    if (e.hp <= 0) e.enter('DEAD')
    else {
      e.enter('HURT', ai.hurt)
      e.x = Math.max(
        e.size / 2,
        Math.min(world.width - e.size / 2, e.x + side * 30),
      )
    }
  }
}
