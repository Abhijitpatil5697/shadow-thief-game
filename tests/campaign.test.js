import { it, expect } from 'vitest'
import { Run } from '../src/game/systems/Run'
import { target, Enemy } from '../src/game/entities/Enemy'
import { overlaps } from '../src/game/utils/collisionUtils'
import { project } from '../src/game/utils/shadowMath'
import { unlock } from '../src/game/config/levelConfig'
import { powers } from '../src/game/config/powers'

it.each([1, 2, 3, 4, 5])(
  'can clear level %i using only normal controls',
  (level) => {
    const r = new Run(level)
    for (let i = 0; i < 9000 && !r.result; i++) {
      const keys = new Set()
      const e = r.enemies[0]
      if (e) {
        const dx = e.x - r.x
        if (Math.abs(dx) > 100) keys.add(dx > 0 ? 'right' : 'left')
        r.drag = { x: dx > 0 ? 55 : 1225, y: 390 }
        if (Math.abs(dx) < 100 || overlaps(r.shadows, e.x, e.size * 0.36)) {
          for (const key of ['blast', 'blade', 'kick', 'punch']) keys.add(key)
        }
        if (
          r.enemies.some((e) => e.state === 'PREPARE_ATTACK' && e.timer < 0.15)
        ) {
          if (!r.cool.shield) keys.add('shield')
          else if (!r.shield) keys.add('flash')
        }
      }
      const warning = r.enemies.find(
        (e) => e.state === 'PREPARE_ATTACK' || e.state === 'ATTACK',
      )
      if (
        r.lights[0].type === 'movable' &&
        warning &&
        !r.shield &&
        r.cool.shield
      ) {
        const right = warning.aim < 640
        keys.delete('right')
        keys.delete('left')
        keys.add(right ? 'right' : 'left')
        r.drag = { x: right ? 55 : 1225, y: 390 }
      }
      r.step(1 / 60, keys)
    }
    expect(r.result).toBe('won')
    expect(r.kills).toBe(r.config.goal)
    expect(unlock(level)).toBe(Math.min(5, level + 1))
    const score = r.score
    r.step(1, new Set())
    expect(r.score).toBe(score)
  },
)
it('chooses the closest active shadow and checks the committed strip', () => {
  const shadows = [
    project(500, { x: 200, y: 350 }),
    project(500, { x: 800, y: 350 }),
  ]
  expect(target(990, shadows)).toBe(800)
  expect(target(120, shadows)).toBe(200)
  expect(overlaps(shadows, 825, 25)).toBe(true)
  expect(overlaps(shadows, 826, 25)).toBe(false)
  const r = new Run()
  r.shadows = shadows
  const e = new Enemy('Runner', true)
  e.x = 770
  e.enter('CHASE_SHADOW')
  e.step(0.01, shadows)
  expect(e.state).toBe('PREPARE_ATTACK')
  r.shadows = [shadows[1]]
  e.step(1, r.shadows)
  expect(e.step(0.01, r.shadows)).toBe(true)
  r.strike(e)
  expect(r.points).toBe(20)
  expect(r.lives).toBe(3)
  expect(e.step(0.01, r.shadows)).toBeFalsy()
})
it('protects during immunity and shield windows', () => {
  const r = new Run()
  r.step(0.01, new Set())
  const hit = { aim: 710, range: 10 }
  r.strike(hit)
  r.strike(hit)
  expect(r.lives).toBe(2)
  r.step(1.51, new Set(['shield']))
  r.strike(hit)
  expect(r.lives).toBe(2)
  r.step(3.01, new Set(['shield']))
  r.strike(hit)
  expect(r.lives).toBe(1)
})
it('limits each attack to a single hit and enforces cooldown', () => {
  const r = new Run()
  r.step(0.01, new Set())
  const e = r.enemies[0]
  e.x = 700
  for (let i = 0; i < 60; i++) r.step(0.02, new Set(['punch']))
  expect(e.hp).toBe(40)
  expect(r.cool.punch).toBeCloseTo(powers.punch.cooldown - 1.18)
})
it('blocks locked powers and supports stun, freeze and shrink', () => {
  const keys = new Set(['blast', 'flash', 'freeze', 'shrink', 'east'])
  const first = new Run()
  first.step(0.1, keys)
  expect(first.attack).toBe(0)
  const final = new Run(5)
  final.step(0.1, keys)
  const x = final.lights[0].x
  const timer = final.enemies[0].timer
  final.step(0.1, keys)
  expect(final.lights[0].x).toBe(x)
  expect(final.enemies[0].timer).toBe(timer)
  expect(final.shadows).toHaveLength(2)
  expect(final.shadows[0]).toEqual(project(final.x, final.lights[0], 0.25))
})
it('scores survival and perfect clear once', () => {
  const r = new Run(5)
  r.step(1, new Set())
  expect(r.score).toBe(10)
  r.enemies[0].hp = 20
  r.enemies[0].x = r.x
  r.step(0.01, new Set(['punch']))
  expect(r.score).toBe(10)
  for (let i = 0; i < 7; i++) r.step(0.02, new Set())
  expect(r.score).toBe(360)
  expect(r.coins).toBe(1)
  r.step(1, new Set())
  expect(r.score).toBe(360)
})
