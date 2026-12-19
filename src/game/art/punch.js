import { world } from '../config/gameConstants'
import { powers } from '../config/powers'

// Draw in local coordinates so both hands use the same mirrored pose.
export function drawPunch(g, run) {
  let facing = run.facing
  if (!run.impacts) return facing
  for (const hit of run.impacts) {
    const t = (run.time - hit.start) / powers.punch.duration
    if (t >= 1) continue
    const d = hit.side
    if (hit === run.impacts[0]) facing = d
    const extension =
      t < 0.22
        ? 1 - (1 - t / 0.22) ** 3
        : 1 - Math.max(0, (t - 0.45) / 0.55) ** 2
    const alpha = Math.min(1, (1 - t) * 5)
    const shoulder = world.floor - run.altitude - 38
    const distance = Math.max(52, (hit.x - run.x) * d + 12)
    const x = run.x + d * (26 + (distance - 26) * extension)
    const y = shoulder + 8 + (hit.y - shoulder - 8) * extension
    const elbow = (run.x + x) / 2
    const bend = shoulder + 18 * (1 - extension)
    for (const [width, color] of [
      [23, 0xb879ff],
      [18, 0x25143e],
      [6, 0x593592],
    ]) {
      g.lineStyle(width, color, alpha)
        .lineBetween(run.x + 9 * d, shoulder, elbow, bend)
        .lineBetween(elbow, bend, x, y)
    }
    // Cuff, curled fingers and thumb
    g.save().translateCanvas(x, y).scaleCanvas(d, 1)
    g.fillStyle(0xff6654, alpha).fillRoundedRect(-27, -12, 13, 26, 3)
    g.fillStyle(0x241237, alpha).fillRoundedRect(-17, -17, 34, 35, 8)
    g.lineStyle(3, 0xffc364, alpha).strokeRoundedRect(-17, -17, 34, 35, 8)
    for (let i = 0; i < 4; i++)
      g.fillStyle(0xffdf91, alpha).fillRoundedRect(4, -15 + i * 8, 14, 7, 3)
    g.fillStyle(0xff9c4c, alpha).fillRoundedRect(-13, -18, 20, 10, 4)
    g.restore()
    if (t < 0.18 || t > 0.8) continue
    const burst = (t - 0.18) / 0.62
    g.lineStyle(4, 0xffecaa, 1 - burst)
    for (let i = -3; i <= 3; i++) {
      const angle = i * 0.48
      const dx = d * Math.cos(angle),
        dy = Math.sin(angle),
        r = 22 + burst * 35
      g.lineBetween(
        x + dx * r,
        y + dy * r,
        x + dx * (r + 18),
        y + dy * (r + 18),
      )
    }
  }
  return facing
}
