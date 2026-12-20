import { it, expect } from 'vitest'
import { Run } from '../src/game/systems/Run'
it('bounds movement', () => {
  const run = new Run()
  run.step(3, new Set(['left']))
  expect(run.x).toBe(48)
})
import { project } from '../src/game/utils/shadowMath'
it('casts away, clamps and rejects invalid positions', () => {
  const tip = (x, y) => project(600, { x, y })[5].x
  expect(tip(300, 250)).toBe(750)
  expect(tip(900, 350)).toBe(300)
  expect(tip(600, 450)).toBe(642)
  expect(tip(0, 550)).toBe(1010)
  expect(project(2, { x: 500, y: 200 })[5].x).toBe(0)
  expect(project(2, { x: NaN, y: 100 })).toEqual([])
})
it('survives, defeats and collects once', () => {
  const r = new Run()
  const keys = new Set(['shield', 'punch'])
  for (let i = 0; i < 800 && !r.kills; i++) r.step(0.02, keys)
  expect(r.kills).toBe(1)
  expect(r.score).toBeGreaterThanOrEqual(50)
  r.x = r.drops[0]
  r.collect()
  r.collect()
  expect(r.coins).toBe(1)
})
it('loses and restarts with clean state', () => {
  const r = new Run()
  for (let i = 0; i < 1500; i++) r.step(0.02, new Set())
  expect(r.result).toBe('lost')
  expect(new Run().lives).toBe(3)
})
import { validate } from '../src/services/StorageService'
it('validates and migrates', () => {
  expect(
    validate({ version: 1, totalCoins: 8, highScore: 40, unlockedLevel: 2 }),
  ).toMatchObject({ coins: 8, best: 40, unlocked: 2 })
  expect(validate({ coins: -8, unlocked: '5', completed: [{}, -1] })).toEqual(
    validate(),
  )
})
it('keeps Punch ready when pressed early and hits on contact', () => {
  const r = new Run()
  const keys = new Set(['punch'])
  r.step(0.02, keys)
  expect(r.cool.punch).toBe(0)
  for (let i = 0; i < 300 && !r.cool.punch; i++) r.step(0.02, keys)
  expect(r.animation.phase).toBe('windup')
  expect(r.enemies[0].hp).toBe(60)
  expect(r.cool.punch).toBe(3)
  for (let i = 0; i < 7; i++) r.step(0.02, keys)
  expect(r.enemies[0].hp).toBe(40)
})
it('buffers one early tap, then waits for another input', () => {
  const r = new Run()
  r.step(0.02, new Set(['punch']))
  for (let i = 0; i < 410; i++) r.step(0.02, new Set())
  expect(r.enemies[0].hp).toBe(40)
  expect(r.cool.punch).toBe(0)
  expect(r.punchQueued).toBe(false)
})
import { Enemy } from '../src/game/entities/Enemy'
it.each([-1, 1])(
  'punches a nearby enemy opposite the shadow, side %i',
  (side) => {
    const r = new Run()
    r.step(0.01, new Set())
    r.lights[0].x = r.x + side * 300
    r.facing = -side
    const e = r.enemies[0]
    e.x = r.x + side * 90
    r.step(0.01, new Set(['punch']))
    expect(e.hp).toBe(60)
    for (let i = 0; i < 7; i++) r.step(0.02, new Set())
    expect(e.hp).toBe(40)
    expect(r.facing).toBe(side)
    expect(e.x).toBe(r.x + side * 120)
  },
)
it('hits both sides once and preserves long shadow reach', () => {
  const r = new Run()
  r.step(0.01, new Set())
  r.enemies.push(new Enemy('Hunter', false), new Enemy('Hunter', false))
  r.enemies.forEach((e, i) => (e.x = r.x + [210, -85, -210][i]))
  for (let i = 0; i < 10; i++) r.step(0.02, new Set(['punch']))
  expect(r.enemies.map((e) => e.hp)).toEqual([40, 40, 60])
  expect(r.impacts.map((h) => h.side)).toEqual([1, -1])
})
