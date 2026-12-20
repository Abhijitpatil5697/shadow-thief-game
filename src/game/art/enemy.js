import { ai } from '../config/enemies'
import { world } from '../config/gameConstants'
export function drawEnemy(g, e) {
  const recoil =
    e.state === 'HURT'
      ? Math.sin((Math.PI * e.timer) / ai.hurt) * e.recoil * 10
      : 0
  const x = e.x + recoil
  const { size: s, color, aim, range } = e,
    y = world.floor
  const preparing = e.state === 'PREPARE_ATTACK'
  const striking = e.state === 'ATTACK'
  const recovering = e.state === 'RECOVER'
  if (preparing || striking || recovering) {
    const side = Math.sign(aim - x) || 1
    const lift = preparing ? 1 - e.timer / e.windup : 0
    const reach = striking
      ? 1
      : recovering
        ? Math.max(0, 1 - (ai.recover - e.timer) * 4)
        : 0
    const handX = (x + side * s * 0.58) * (1 - reach) + aim * reach
    const handY = y - s * (0.44 + lift * 0.78) * (1 - reach) + reach * 12
    const elbowX = x + side * s * 0.54,
      elbowY = y - s * (0.56 + 0.27 * lift)
    g.lineStyle(13, 0x241535)
      .lineBetween(x, y - s * 0.55, elbowX, elbowY)
      .lineBetween(elbowX, elbowY, handX, handY)
    g.fillStyle(color).fillCircle(handX, handY, s * 0.15)
    if (striking)
      g.lineStyle(5, 0xffd088).strokeEllipse(aim, y + 12, range * 2, 30)
  }
  g.fillStyle(0x180d26).fillEllipse(x, y - s / 2, s * 0.76, s)
  g.lineStyle(2, color).strokeEllipse(x, y - s / 2, s * 0.76, s)
  if (e.state === 'HURT')
    g.fillStyle(0xfff5aa, 0.6).fillEllipse(x, y - s / 2, s * 0.76, s)
  if (e.type === 'King') {
    for (let i = -1; i <= 1; i++)
      g.fillStyle(color).fillTriangle(
        x + 30 * i - 17,
        y - s + 20,
        x + 30 * i + 17,
        y - s + 20,
        x + 40 * i,
        y - s - 12,
      )
  } else if (e.type === 'Giant') {
    g.fillStyle(0x462a73).fillRoundedRect(
      x - s * 0.49,
      y - s * 0.6,
      s * 0.98,
      s * 0.48,
      14,
    )
  } else
    for (const d of [-1, 1]) {
      g.fillStyle(color).fillTriangle(
        x + d * s * 0.34,
        y - s * 0.66,
        x + d * s * 0.09,
        y - s * 0.85,
        x + d * s * (e.type === 'Runner' ? 0.72 : 0.39),
        y - s * 0.99,
      )
    }
  g.fillStyle(color).fillRect(
    x - s * 0.4,
    y - s - 10,
    (s * 0.8 * e.hp) / e.max,
    5,
  )
  for (const d of [-1, 1]) g.fillCircle(x + s * 0.14 * d, y - s * 0.61, 4)
  if (['PREPARE_ATTACK', 'ATTACK'].includes(e.state)) {
    g.fillStyle(0xff264f, 0.65).fillRect(aim - range, y, range * 2, 35)
    g.fillStyle(0xffe092).fillRect(
      aim - range,
      y + 30,
      range * 2 * Math.max(0, e.timer / e.windup),
      5,
    )
    g.lineStyle(4, 0xffdb90).strokeCircle(x, y - s - 35, 17)
    g.fillStyle(0xff6454)
      .fillRect(x - 2, y - s - 46, 4, 13)
      .fillCircle(x, y - s - 27, 3)
  }
}
