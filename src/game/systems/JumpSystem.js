import { hero, world } from '../config/gameConstants'

// Read the resolved Arcade body, including this frame's platform collision.
export function updateJump(body, pressed, previous, dt) {
  const grounded =
    body.velocity.y >= 0 && (body.onFloor() || body.touching.down)
  if (grounded && pressed) body.setVelocityY(hero.jumpVelocity)
  const height = Math.max(0, world.floor - body.bottom)
  if (body.velocity.y < 0) return { height, phase: 'jump', landing: 0 }
  if (!grounded) return { height, phase: 'fall', landing: 0 }
  const landing =
    previous.phase === 'fall' || previous.phase === 'jump'
      ? hero.landingTime
      : Math.max(0, previous.landing - dt)
  return { height: 0, phase: landing ? 'land' : 'ground', landing }
}
