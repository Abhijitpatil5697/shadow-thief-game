import { it, expect } from 'vitest'
import { Run } from '../src/game/systems/Run'
import { damageFor } from '../src/game/systems/CombatSystem'
import { strikes, clips } from '../src/game/config/animations'
import { pose } from '../src/game/art/rig'
import { fighterSheets } from '../src/game/art/manifest'
function setup() {
  const r = new Run(3, 5)
  r.step(0.01, new Set())
  const enemy = r.enemies[0]
  enemy.x = 715
  enemy.hp = enemy.max = 500
  return [r, enemy]
}
const step = (r, ...keys) => r.step(0.01, new Set(keys))
it.each(['punch', 'kick', 'blade', 'blast'])(
  '%s deals damage only inside its active window',
  (key) => {
    const [r, e] = setup()
    step(r, key)
    expect(r.animation.phase).toBe('windup')
    expect(e.hp).toBe(500)
    while (r.animation.phase === 'windup') step(r)
    expect(r.animation.phase).toBe('active')
    expect(e.hp).toBe(500 - damageFor(key, 0, false))
    expect(e.state).toBe('HURT')
    expect(e.x).toBeGreaterThan(715)
    while (r.animation.phase === 'active') step(r)
    expect(r.animation.phase).toBe('recovery')
    expect(r.attackZones).toEqual([])
    while (r.action) step(r)
    expect(e.hp).toBe(500 - damageFor(key, 0, false))
  },
)
it('rechecks geometry after wind-up and cannot hit a late arrival in recovery', () => {
  const [r, e] = setup()
  step(r, 'punch')
  e.x = 1220
  while (r.animation.phase !== 'recovery') step(r)
  e.x = r.x
  while (r.action) step(r)
  expect(e.hp).toBe(500)
})
it('chains a buffered kick after punch recovery and applies resistance', () => {
  const [r, e] = setup()
  e.resistance = 0.2
  step(r, 'punch')
  step(r, 'kick')
  expect(r.action.key).toBe('punch')
  for (let i = 0; i < 60; i++) step(r)
  expect(r.animation).toMatchObject({
    name: 'kick',
    combo: true,
    phase: 'active',
  })
  expect(e.hp).toBe(500 - 16 - 30)
})
it('damage interrupts wind-up and blocks conflicting inputs', () => {
  const [r, e] = setup()
  step(r, 'punch')
  r.strike({ aim: r.x, range: 30 })
  for (let i = 0; i < 20; i++) step(r, 'kick', 'dodge')
  expect(r.animation.name).toBe('hurt')
  expect(r.attackZones).toEqual([])
  expect(e.hp).toBe(500)
})
it('supports airborne kick and a grounded dodge with no automatic invulnerability', () => {
  const [r, e] = setup()
  e.x = 880
  r.step(0.01, new Set(['kick']), 85)
  expect(r.animation.name).toBe('jumpKick')
  for (let i = 0; i < 15; i++) r.step(0.01, new Set(), 85)
  expect(e.hp).toBe(470)
  while (r.action) step(r)
  step(r, 'dodge', 'right', 'blade')
  expect(r.animation.name).toBe('dodge')
  expect(r.action).toBeNull()
  expect(r.immune).toBe(0)
})
it('maps all animation clips to finite mirrored poses and future sprite frames', () => {
  for (const name of Object.keys(clips)) {
    expect(fighterSheets.hero.frames[name]).toBeGreaterThan(0)
    for (const phase of Object.hasOwn(strikes, name)
      ? ['windup', 'active', 'recovery']
      : ['pose']) {
      const a = { name, phase, progress: 0.5, frame: 0.5, facing: 1 }
      const right = pose(a, 1)
      expect(right.flat().every(Number.isFinite)).toBe(true)
      expect(pose({ ...a, facing: -1 }, 1)).toEqual(
        right.map(([x, y]) => [-x, y]),
      )
    }
  }
})
import { sheetFrame } from '../src/game/art/fighter'
import { projectPose } from '../src/game/utils/shadowMath'
it('uses one pose for both light projections and sword hit geometry', () => {
  const [r] = setup()
  step(r, 'blade')
  for (let i = 0; i < 21; i++) step(r)
  expect(r.animation.phase).toBe('active')
  expect(r.projected).toHaveLength(2)
  for (const [i, points] of r.projected.entries()) {
    expect(points).toEqual(projectPose(r.joints, r.shadows[i]))
    expect(points[13][0]).toBeGreaterThanOrEqual(r.attackZones[i][0].x)
    expect(points[13][0]).toBeLessThanOrEqual(r.attackZones[i][2].x)
  }
  expect(r.projected[0][10][0]).toBeGreaterThan(r.x)
  expect(r.projected[1][10][0]).toBeLessThan(r.x)
  expect(
    sheetFrame({ ...r.animation, frame: 1 }) -
      sheetFrame({ ...r.animation, frame: 0 }),
  ).toBe(9)
})
it('holds enemy damage until the attack frame and resolves it once', () => {
  const [r, e] = setup()
  e.aim = 700
  e.enter('PREPARE_ATTACK', 0.06)
  step(r)
  expect(r.lives).toBe(3)
  for (let i = 0; i < 10; i++) step(r)
  expect(r.lives).toBe(2)
  expect(e.state).toBe('ATTACK')
  r.immune = 0
  for (let i = 0; i < 20; i++) step(r)
  expect(r.lives).toBe(2)
  expect(e.state).toBe('RECOVER')
})
it('ignores input after death or victory', () => {
  for (const win of [true, false]) {
    const r = new Run(5)
    step(r)
    const e = r.enemies[0]
    e.x = r.x
    if (win) {
      e.hp = 20
      step(r, 'punch')
    } else {
      r.lives = 1
      e.aim = r.x
      e.enter('ATTACK')
    }
    for (let i = 0; i < 20; i++) step(r)
    expect(r.animation.name).toBe(win ? 'victory' : 'death')
    const before = r.time
    step(r, 'left', 'kick')
    expect(r.time).toBe(before)
    expect(r.action).toBeNull()
  }
})
