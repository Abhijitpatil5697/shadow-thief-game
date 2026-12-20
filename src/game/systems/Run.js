import { interrupt, locomotion, sample } from './AnimationSystem'
import { levels } from '../config/levelConfig'
import { combat } from './CombatSystem'
import { Enemy } from '../entities/Enemy'
import { LightSource } from '../entities/LightSource'
import { project } from '../utils/shadowMath'
import { overlaps } from '../utils/collisionUtils'
import { world, hero, immunity, rewards } from '../config/gameConstants'
const empty = new Set()
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export class Run {
  constructor(level = 1, unlocked = level, upgrades = {}) {
    this.speed = hero.speed
    this.dodge = this.guardTime = this.walkTime = 0
    this.phase = 'ground'
    this.impacts = []
    this.level = level
    this.unlocked = unlocked
    this.upgrades = upgrades
    // Level IDs start at one. unlocked can exceed level when replaying an earlier stage.
    this.config = levels[level - 1]
    this.lights = this.config.lights.map((args) => new LightSource(...args))
    this.lightTime = 0
    this.points = this.kills = this.coins = 0
    this.drops = []
    this.cool = {}
    this.active = {}
    this.hit = new Set()
    this.drag = null
    this.enemies = []
    this.spawned = 0
    this.nextSpawn = 0
    this.x = world.width / 2
    this.facing = 1
    this.lives = hero.lives
    this.immune = this.attack = this.shield = this.time = 0
    this.state = 'idle'
  }
  projectShadows() {
    this.shadows = this.lights
      .filter((l) => l.active)
      .map((light) =>
        project(this.x, light, this.active.shrink ? 0.25 : 1, this.altitude),
      )
  }
  get score() {
    return this.points + Math.floor(this.time) * rewards.second
  }
  collect() {
    if (!this.drops.length) return
    this.drops = this.drops.filter((x) => {
      if (Math.abs(this.x - x) > rewards.pickup) return true
      this.coins++
      return false
    })
  }
  strike(enemy) {
    // Resolve the committed strike against current shadows. Blocking a hit earns no dodge points.
    if (!overlaps(this.shadows, enemy.aim, enemy.range)) {
      this.points += rewards.dodge
      return
    }
    if (this.immune > 0 || this.shield > 0 || this.result) return
    interrupt(this, 'hurt')
    this.attackZones = []
    this.animation = sample(this)
    this.immune = immunity
    if (--this.lives === 0) this.result = 'lost'
  }
  // Advance one frame with elapsed seconds, action names and feet height above the bridge.
  step(dt, keys, altitude = 0, phase = altitude > 0 ? 'jump' : 'ground') {
    if (this.result) return
    this.altitude = altitude
    this.immune = Math.max(0, this.immune - dt)
    this.time += dt
    const velocity = locomotion(this, dt, keys, phase)
    this.x = clamp(
      this.x + velocity * dt,
      hero.margin,
      world.width - hero.margin,
    )
    const { goal, wave, margin, interval, limit } = this.config
    if (
      this.spawned < goal &&
      this.enemies.length < limit &&
      this.time >= this.nextSpawn
    ) {
      this.enemies.push(
        new Enemy(wave[this.spawned % wave.length], this.spawned % 2 === 0),
      )
      this.spawned++
      this.nextSpawn = this.time + interval
    }
    // Stop the light clock during Freeze so automatic lanterns resume without skipping ahead.
    if (!this.active.freeze) {
      this.lightTime += dt
      this.lights.forEach((l, i) =>
        l.move(
          dt,
          i ? empty : keys,
          this.lightTime + i * 3,
          i ? null : this.drag,
          margin,
        ),
      )
    }
    // Share one projection per active light across attacks, targeting and rendering.
    this.projectShadows()
    // Resolve player hits first so a defeated or interrupted enemy cannot strike this frame.
    combat(this, dt, keys)
    for (const e of this.enemies)
      if (e.state === 'DEAD') {
        this.points += rewards.kill
        this.kills++
        this.drops.push(e.x)
      }
    this.collect()
    if (this.enemies.some(e=>e.state==='DEAD')) this.enemies = this.enemies.filter((e) => e.state !== 'DEAD')
    if (this.kills === goal) {
      this.result = 'won'
      this.points +=
        rewards.clear + (this.lives === hero.lives ? rewards.perfect : 0)
      this.coins += this.drops.length
      this.drops = []
    }
    // Flash suspends enemy timers only. Player cooldowns and survival time still advance.
    if (!this.active.flash)
      for (const enemy of this.enemies)
        if (enemy.step(dt, this.shadows)) this.strike(enemy)
    if (this.result) {
      interrupt(this, this.result === 'won' ? 'victory' : 'death')
      this.attackZones = []
      this.animation = sample(this)
    }
  }
}
