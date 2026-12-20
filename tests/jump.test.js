import { expect, it } from 'vitest'
import { world, hero } from '../src/game/config/gameConstants'
import { updateJump } from '../src/game/systems/JumpSystem'
import { Run } from '../src/game/systems/Run'
import { project } from '../src/game/utils/shadowMath'
it('only launches on a grounded press and allows another jump after landing', () => {
  const body = {
    bottom: world.floor,
    velocity: { y: 0 },
    touching: { down: false },
    onFloor: () => body.bottom === world.floor,
    setVelocityY(y) {
      this.velocity.y = y
    },
  }
  const tick = (pressed) => updateJump(body, pressed, jump, 0.016)
  let jump = { phase: 'ground', landing: 0 }
  jump = tick(true)
  expect(body.velocity.y).toBe(hero.jumpVelocity)
  expect(jump.phase).toBe('jump')
  body.bottom -= 70
  body.velocity.y = -120
  jump = tick(true)
  expect(body.velocity.y).toBe(-120)
  body.velocity.y = 160
  jump = tick(true)
  expect(jump).toMatchObject({ height: 70, phase: 'fall' })
  body.bottom = world.floor
  body.velocity.y = 0
  jump = tick(false)
  expect(jump.phase).toBe('land')
  expect(tick(true).phase).toBe('jump')
})
it.each([-1, 1])(
  'projects airborne feet and silhouette onto the bridge, direction %i',
  (d) => {
    const light = { x: 640 - d * 150, y: 250 }
    const air = project(640, light, 1, 80)
    expect((air[0].x - 640) * d).toBeGreaterThan(0)
    expect((air[5].x - project(640, light)[5].x) * d).toBeGreaterThan(0)
    expect(air.map((p) => p.y)).toEqual(project(640, light).map((p) => p.y))
    expect(
      project(640, { x: 640, y: 450 }, 1, 150).every((p) =>
        Number.isFinite(p.x),
      ),
    ).toBe(true)
  },
)
it('permits movement and Punch while airborne and leaves both shadows vulnerable', () => {
  const r = new Run(3)
  r.step(0.01, new Set())
  const e = r.enemies[0]
  e.x = 900
  r.step(0.02, new Set(['right', 'punch']), 100)
  expect(r.x).toBeGreaterThan(640)
  expect(e.hp).toBe(60)
  for (let i = 0; i < 7; i++) r.step(0.02, new Set(), 100)
  expect(e.hp).toBe(40)
  expect(r.shadows).toHaveLength(2)
  e.aim = r.shadows[1][5].x
  e.enter('ATTACK')
  r.step(0.01, new Set(), 100)
  expect(r.lives).toBe(2)
})
