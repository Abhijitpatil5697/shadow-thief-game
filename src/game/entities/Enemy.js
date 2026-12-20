import { enemies, ai } from '../config/enemies'
import { world } from '../config/gameConstants'
export function target(x, shadows) {
  let best
  for (const polygon of shadows) {
    if (!polygon.length) continue
    // project() places the feet at vertex 0 and the far tip at vertex 5 in either direction.
    const start = polygon[0].x,
      end = polygon[5].x
    const point = Math.min(
      Math.max(start, end),
      Math.max(Math.min(start, end), x),
    )
    if (best === undefined || Math.abs(x - point) < Math.abs(x - best))
      best = point
  }
  return best
}
export class Enemy {
  constructor(type, right) {
    Object.assign(this, enemies[type], { type, max: enemies[type].hp })
    this.x = right ? world.width - this.size / 2 : this.size / 2
    this.range ??= ai.range
    this.enter('SPAWN', ai.spawn)
  }
  enter(state, timer = 0) {
    this.state = state
    this.timer = timer
  }
  step(dt, shadows) {
    if (this.state === 'ATTACK' && !this.delivered) {
      this.delivered = true
      return true
    }
    if ((this.timer -= dt) > 0) return
    switch (this.state) {
      case 'SPAWN':
        this.enter('IDLE', ai.idle)
        break
      case 'IDLE':
      case 'RECOVER':
      case 'HURT':
        this.enter('CHASE_SHADOW')
        break
      case 'CHASE_SHADOW': {
        const goal = target(this.x, shadows)
        if (goal === undefined) return
        const dx = goal - this.x
        if (Math.abs(dx) <= Math.min(this.range * 0.8, this.size * 0.38)) {
          // Lock the warning in world space so moving the shadow can dodge the attack.
          this.aim = goal
          this.enter('PREPARE_ATTACK', this.windup)
        } else this.x += Math.sign(dx) * Math.min(Math.abs(dx), this.speed * dt)
        break
      }
      case 'PREPARE_ATTACK':
        this.enter('ATTACK', ai.active)
        this.delivered = false
        break
      case 'ATTACK':
        this.enter('RECOVER', ai.recover)
        break
    }
  }
}
