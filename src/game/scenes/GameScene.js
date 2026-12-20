import { fighterSheets } from '../art/manifest'
import { updateJump } from '../systems/JumpSystem'
import { drawFighter } from '../art/fighter'
import { sample } from '../systems/AnimationSystem'
import { motion } from '../config/animations'
import { environment } from '../art/forest'
import { drawEnemy } from '../art/enemy'
import { lantern } from '../art/lantern'
import { Run } from '../systems/Run'
import { listen } from '../systems/InputSystem'
import Phaser from 'phaser'
import { world } from '../config/gameConstants'

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('game')
  }
  create() {
    const bus = (this.bus = this.registry.get('bus'))
    const center = world.width / 2
    // Expand the view around a fixed playfield so phone shape never changes reach or spawn points.
    const fit = () => {
      const { width, height } = this.scale.gameSize
      this.cameras.main
        .setSize(width, height)
        .centerOn(center, world.height / 2)
      this.physics.world.setBounds(0, 0, world.width, world.height)
    }
    fit()
    this.scale.on('resize', fit)
    this.events.once('shutdown', () => this.scale.off('resize', fit))
    this.events.once('destroy', () => this.scale.off('resize', fit))
    environment(this, bus.level)
    const platform = this.physics.add.staticImage(
      center,
      (world.height + world.floor) / 2,
      'bridge',
    )
    this.ink = this.add.graphics()
    this.player = this.physics.add
      .image(center, world.spawnY, 'thief')
      .setCollideWorldBounds(true)
    this.physics.add.collider(this.player, platform)
    this.motes = Array.from({ length: navigator.hardwareConcurrency <= 4 ? 20 : 48 }, () =>
      this.add.circle(
        Math.random() * world.width,
        300 + Math.random() * 250,
        1 + Math.random(),
        0xffd799,
      ),
    )
    // Home renders the environment without starting the level or registering gameplay input.
    if (!bus.level) {
      this.player.setX(870)
      return
    }
    // Keep the Arcade body at its original size while the visible image tilts and stretches.
    this.player.setVisible(false)
    this.jump = { phase: 'ground', landing: 0 }
    this.actor = this.add.graphics().setDepth(2)
    const sheet = fighterSheets.hero
    if (this.textures.exists(sheet.key))
      this.sheet = this.add
        .image(center, world.floor, sheet.key)
        .setOrigin(...sheet.origin)
        .setDepth(3)
    this.run = new Run(bus.level, bus.unlocked, bus.upgrades)
    this.held = new Map()
    let pointer
    this.input.on('pointerdown', (p) => {
      const l = this.run.lights[0]
      if (Math.hypot(p.worldX - l.x, p.worldY - l.y) < 70) pointer = p
    })
    this.input.on('pointermove', (p) => {
      if (pointer === p && p.isDown)
        this.run.drag = { x: p.worldX, y: p.worldY }
    })
    const release = () => {
      pointer = null
      this.run.drag = null
    }
    this.input.on('pointerup', release)
    this.input.on('pointerupoutside', release)
    this.pressed = new Set()
    this.keys = new Set()
    const stop = listen(bus, this.held, this.pressed)
    const inactive = () => {
      if (!this.run.result && !this.scene.isPaused())
        bus.emit('toggle', 'pause')
    }
    const hidden = () => {
      if (document.hidden) inactive()
    }
    window.addEventListener('blur', inactive)
    document.addEventListener('visibilitychange', hidden)
    const cleanup = () => {
      stop()
      disconnect()
      window.removeEventListener('blur', inactive)
      document.removeEventListener('visibilitychange', hidden)
    }
    this.elapsed = 0
    // Pause synchronously so a blur immediately after Resume cannot see stale scene state.
    const disconnect = bus.on('toggle', (mode) => {
      if (this.run.result) return
      release()
      this.held.clear()
      this.pressed.clear()
      if (mode === 'pause' && this.scene.isPaused()) return
      if (this.scene.isPaused()) {
        this.sys.resume()
        bus.emit('state', 'running')
      } else {
        this.sys.pause()
        bus.emit('state', 'paused')
      }
    })
    this.events.once('shutdown', cleanup)
    this.events.once('destroy', cleanup)
    bus.emit('state', 'running')
  }
  update(_, delta) {
    if (!this.run) return
    const { lives, coins, attack } = this.run
    this.keys.clear()
    for (const key of this.held.values()) this.keys.add(key)
    for (const key of this.pressed) this.keys.add(key)
    // Cap simulation catch-up after a slow frame. Phaser supplies milliseconds, Run uses seconds.
    const dt = Math.min(delta, 50) / 1000
    if (this.run.result) {
      // Let the terminal pose finish without advancing enemies, timers or score.
      this.run.reactionTime += dt
      this.run.animation = sample(this.run)
      this.run.altitude = Math.max(0, world.floor - this.player.body.bottom)
      this.run.projectShadows()
      drawFighter(this.actor.clear(), this.run, this.sheet)
      if (this.run.reactionTime >= motion.ending) {
        this.sys.pause()
        this.bus.emit('state', this.run.result)
        this.bus.emit('finish', this.run)
      }
      return
    }
    this.jump = updateJump(
      this.player.body,
      this.pressed.has('jump') && !this.run.dodge && !this.run.reaction,
      this.jump,
      dt,
    )
    this.pressed.clear()
    this.run.step(dt, this.keys, this.jump.height, this.jump.phase)
    if (lives !== this.run.lives) this.bus.emit('sound', 82)
    else if (coins !== this.run.coins) this.bus.emit('sound', 880)
    else if (!attack && this.run.attack) this.bus.emit('sound', 190)
    // Throttle React snapshots but always publish the final score, even between ticks.
    if (!this.nextHud || this.run.time >= this.nextHud || this.run.result) {
      this.nextHud = this.run.time + 0.1
      this.bus.emit('hud', {
        time: this.run.time,
        phase: this.jump.phase,
        action: this.run.animation.name,
        combatPhase: this.run.animation.phase,
        combo: this.run.animation.combo,
        punchReady: this.run.punchReady,
        aiming: this.run.punchQueued,
        hitHp: this.run.lastPunch?.hp,
        hitMax: this.run.lastPunch?.max,
        punchDamage:
          this.run.lastPunch?.until > this.run.time
            ? this.run.lastPunch.damage
            : 0,
        active: { ...this.run.active },
        score: this.run.score,
        coins: this.run.coins,
        kills: this.run.kills,
        ...this.run.cool,
        lives: this.run.lives,
      })
    }
    this.ink.clear()
    for (const light of this.run.lights) lantern(this.ink, light)
    for (const x of this.run.drops)
      this.ink
        .fillStyle(0xffad22)
        .fillCircle(x, 524, 15)
        .lineStyle(3, 0xffef98)
        .strokeCircle(x, 524, 11)
    for (const e of this.run.enemies) drawEnemy(this.ink, e)
    drawFighter(this.actor.clear(), this.run, this.sheet)
    this.player.setX(this.run.x)
    this.elapsed += delta / 1000
    this.motes.forEach((dot, i) => {
      dot.alpha = 0.45 + 0.4 * Math.sin(this.elapsed * 2 + i)
      dot.y -= delta * (0.005 + (i % 5) * 0.002)
      if (dot.y < 260) dot.y = world.floor
    })
  }
}
