import { hero, world } from '../config/gameConstants'

// Animate a separate foot-anchored image so squash never resizes the collider.
export function poseThief(image, run, facing, jump, velocity) {
  const lift = Math.min(1, Math.abs(velocity / hero.jumpVelocity))
  const squash = jump.landing / hero.landingTime
  const stretch = (jump.phase === 'jump' ? 0.16 : 0.09) * lift - 0.25 * squash
  image
    .setPosition(run.x, world.floor - jump.height)
    .setFlipX(facing < 0)
    .setScale(1 - stretch * 0.65, 1 + stretch)
    .setAngle(
      facing *
        (jump.phase === 'jump' ? -10 : jump.phase === 'fall' ? 12 : 0) *
        lift,
    )
}
