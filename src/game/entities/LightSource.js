import { world } from '../config/gameConstants'
export class LightSource {
  constructor(x = 310, type = 'movable', y = 300) {
    Object.assign(this, {
      x,
      y,
      type,
      origin: x,
      intensity: 1,
      radius: 86,
      speed: 360,
      active: true,
      offset: 0,
    })
  }
  get height() {
    return world.floor - this.y
  }
  move(dt, keys, time, drag, margin = 55) {
    if (!this.active || this.type === 'fixed') return
    const auto = this.type === 'auto'
    // An automatic lantern follows its original path plus a bounded player correction.
    const base = auto ? this.origin + 360 * Math.sin(time * 0.8) : this.x
    const motion =
      (Number(keys.has('east')) - Number(keys.has('west'))) * dt * this.speed
    if (auto)
      this.offset = Math.max(
        -130,
        Math.min(130, drag ? drag.x - base : this.offset + motion),
      )
    this.x = Math.max(
      margin,
      Math.min(
        world.width - margin,
        auto ? base + this.offset : (drag?.x ?? base + motion),
      ),
    )
    if (drag) this.y = Math.max(145, Math.min(390, drag.y))
  }
}
