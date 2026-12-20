import { fighterSheets } from './manifest'
import { pose } from './rig'
import { projectPose } from '../utils/shadowMath'
import { world } from '../config/gameConstants'

function bones(g, p, d, shadow, lit) {
  const dark = shadow ? 0x020106 : 0x100c20
  const rim = shadow ? 0x100d19 : 0x6a528c
  function segment(a, b, w, color) {
    const [x, y] = p[a],
      [u, v] = p[b]
    g.lineStyle(w, color).lineBetween(x, y, u, v)
    g.fillStyle(color)
      .fillCircle(x, y, w / 2)
      .fillCircle(u, v, w / 2)
  }
  for (const [a, b, w] of [
    [0, 8, 12],
    [8, 9, 10],
    [1, 4, 11],
    [4, 5, 10],
    [0, 1, 22],
    [0, 6, 13],
    [6, 7, 11],
    [1, 2, 12],
    [2, 3, 11],
  ]) {
    segment(a, b, w + 2, rim)
    segment(a, b, w, shadow ? dark : a === 0 && b === 1 ? 0x392452 : dark)
  }
  if (p[13]) {
    const [hx, hy] = p[3],
      [tx, ty] = p[13]
    const dx = (tx - hx) * 0.17,
      dy = (ty - hy) * 0.17
    g.lineStyle(5, shadow ? dark : 0xffba64).lineBetween(hx - dy, hy + dx, hx + dy, hy - dx)
    segment(3, 13, 7, rim)
    segment(3, 13, 3, shadow ? dark : 0xfff6c9)
  }
  if (shadow) segment(1, 10, 15, dark)
  const [x, y] = p[10]
  const radius = shadow ? 12 : 20
  g.fillStyle(rim).fillCircle(x, y, radius + 1)
  g.fillStyle(dark).fillCircle(x, y, radius)
  if (!shadow) {
    g.fillStyle(0x49316e).fillTriangle(
      x - 18 * d,
      y - 3,
      x - 9 * d,
      y - 18,
      x + 15 * d,
      y - 11,
    )
    g.fillStyle(0x473067).fillTriangle(
      x - 12 * d,
      y + 4,
      x - 24 * d,
      y - 13,
      x + 2 * d,
      y - 18,
    )
    for (const k of [-1, 1])
      g.fillStyle(0xffe494).fillTriangle(
        x + d * 6 + k * 8 - 5,
        y,
        x + d * 6 + k * 8 + 5,
        y,
        x + d * 6 + k * 8 + k * 3,
        y + 5,
      )
  }
  if (!shadow) {
    // Toe caps and a cuff keep the leading foot and fist readable at phone scale.
    for (const i of [7, 9]) {
      const [bx, by] = p[i]
      g.fillStyle(i === 7 && lit ? 0xffcc75 : 0x594572).fillRoundedRect(
        bx - 8 + d * 3,
        by - 5,
        16,
        9,
        3,
      )
    }
    const [fx, fy] = p[3]
    g.fillStyle(0xd53249).fillRoundedRect(fx - 7 - d * 6, fy - 6, 13, 12, 3)
  }
  const scarf = shadow ? rim : 0xff4142
  segment(1, 11, 7, scarf)
  segment(11, 12, 4, scarf)
  g.fillStyle(lit && !shadow ? 0xffda76 : rim).fillCircle(...p[3], 7)
}
// Sprite frames follow simulation time, including pause and interruptions.
export function sheetFrame(animation, sheet = fighterSheets.hero) {
  let first = 0
  for (const [name, count] of Object.entries(sheet.frames)) {
    if (name === animation.name)
      return first + Math.min(count - 1, Math.floor(animation.frame * count))
    first += count
  }
  throw new Error('Missing animation: ' + animation.name)
}
export function drawFighter(g, r, sprite) {
  const a = r.animation
  const joints = r.joints ?? pose(a, r.time)
  const y = world.floor - r.altitude
  const lit = a.phase === 'active'
  for (const [i, poly] of r.shadows.entries()) {
    // Keep the vulnerable lane visible beneath the animated silhouette.
    g.fillStyle(0x04020a, 0.8)
      .fillPoints(poly, true)
      .lineStyle(2, 0x090612)
      .strokePoints(poly, true)
    const projected = r.projected?.[i] ?? projectPose(joints, poly)
    bones(g, projected, a.facing, true, lit)
  }
  for (const zone of r.attackZones) {
    g.fillStyle(0x05030a, 0.55)
      .fillPoints(zone, true)
      .lineStyle(3, 0xffe283)
      .strokePoints(zone, true)
    if (a.name === 'blast')
      for (const i of [0, 2])
        g.fillStyle(0xffe283).fillCircle(zone[i].x, zone[i].y, 13)
  }
  const points = joints.map(([dx, h]) => [r.x + dx, y - h])
  g.setAlpha(r.immune && !r.result && Math.floor(r.time * 12) % 2 ? 0.55 : 1)
  if (sprite)
    sprite
      .setPosition(r.x, y)
      .setFrame(sheetFrame(a))
      .setFlipX(a.facing < 0)
      .setAlpha(g.alpha)
  else bones(g, points, a.facing, false, lit)
  if (a.name === 'blast')
    g.fillStyle(0xd794ff, 0.7).fillCircle(
      ...points[3],
      8 + 12 * Math.sin(a.frame * Math.PI),
    )
  if (a.name === 'shield' || (r.shield && !r.result))
    g.lineStyle(4, 0x69ffff, 0.8).strokeCircle(
      r.x,
      y - 47,
      65 * Math.min(1, r.guardTime * 6),
    )
  for (const hit of r.impacts) {
    const t = (r.time - hit.start) / 0.23
    if (t >= 1) continue
    g.lineStyle(4, 0xffefaa, 1 - t)
    for (let i = 0; i < 8; i++) {
      const dx = Math.cos((i * Math.PI) / 4),
        dy = Math.sin((i * Math.PI) / 4)
      const radius = 12 + 36 * t
      g.lineBetween(
        hit.x + dx * radius,
        hit.y + dy * radius,
        hit.x + dx * (radius + 16),
        hit.y + dy * (radius + 16),
      )
    }
  }
}
