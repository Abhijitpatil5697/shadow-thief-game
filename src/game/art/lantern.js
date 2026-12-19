export function lantern(g, { x, y, radius, intensity, type }) {
  for (let i = 1; i <= 9; i++)
    g.fillStyle(0xffaa31, 0.048 * intensity).fillCircle(x, y, (radius * i) / 9)
  g.lineStyle(4, 0xffd78c).strokeCircle(x, y - 30, 9)
  g.fillStyle(0x331535).fillRoundedRect(x - 19, y - 25, 38, 52, 8)
  g.fillStyle(0xffb541).fillRoundedRect(x - 14, y - 20, 28, 40, 5)
  g.fillStyle(0xfffbd1).fillEllipse(x, y + 4, 15, 27)
  if (type !== 'fixed')
    for (const d of [-1, 1])
      g.fillTriangle(x + d * 40, y, x + d * 31, y - 7, x + d * 31, y + 7)
}
