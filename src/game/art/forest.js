import { assets } from './manifest'
import { world } from '../config/gameConstants'

export function paintTextures(textures) {
  function paint(key, w, h, draw) {
    if (textures.exists(key)) return
    const texture = textures.createCanvas(key, w, h)
    draw(texture.context)
    texture.refresh()
  }
  paint('forest', world.width, world.height, forest)
  paint('bridge', world.width, world.height - world.floor, bridge)
  paint('thief', ...assets.thief, thief)
}

function brushes(c) {
  function path(color, d) {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function circle(x, y, r, color) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    circle(x, y, r, g)
  }
  return { path, circle, glow }
}

function forest(c) {
  const { path, circle, glow } = brushes(c)
  // Keep scenery identical across restarts without affecting gameplay randomness.
  let seed = 29
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = c.createLinearGradient(0, 0, 0, 530)
  ;['#100e2c', '#392361', '#985286', '#fc9885', '#ffcf96'].forEach((color, i) =>
    sky.addColorStop(i / 4, color),
  )
  c.fillStyle = sky
  c.fillRect(0, 0, 1280, 720)
  for (let i = 0; i < 230; i++) {
    const x = rand() * 1280,
      y = rand() * 325
    circle(x, y, rand() * 1.4, '#ffead7aa')
    if (i % 19 === 0)
      path('#ffe8cb', `M${x} ${y - 6}l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z`)
  }
  glow(862, 211, 340, '#ff927bc9')
  glow(862, 211, 163, '#ffc684')
  circle(862, 211, 99, '#ffdeb0')
  for (let i = 0; i < 38; i++) {
    const x = rand() * 1350,
      y = 170 + rand() * 165
    path('#ffa9a03d', `M${x} ${y}q-75 -4 -94 -1q-38 -24 -82 -6l-110 7Z`)
  }
  for (let i = 0; i < 3; i++) {
    const color = ['#854779', '#573464', '#382354'][i]
    let ridge = 'M-10 600'
    for (let x = -10; x < 1350; x += 32)
      ridge +=
        ' L' +
        x +
        ' ' +
        (345 +
          i * 58 -
          (130 * Math.abs(x - 640)) / 640 +
          Math.sin(x / 64 + i) * 27 +
          rand() * 37)
    path(color, ridge + ' V600Z')
  }
  // Spires on the eastern ridge
  c.save()
  c.translate(964, 356)
  for (const [x, h, w] of [
    [-86, 84, 29],
    [-54, 124, 40],
    [-22, 96, 28],
    [5, 171, 43],
    [39, 107, 34],
    [69, 132, 24],
  ]) {
    path(
      '#392052',
      `M${x - w / 2} 40v-${h + 40}h-6l${w / 2 + 6} -${w * 1.7}l${w / 2 + 6} ${w * 1.7}h-6V40Z`,
    )
    c.fillStyle = '#ffb281'
    for (let j = 0; j < 3; j++) c.fillRect(x - 2, 12 - h + j * 19, 4, 9)
  }
  c.restore()
  path('#321c49', 'M630 500L805 359L870 334L1040 321L1280 450V600H630Z')
  function pine(x, y, h, color) {
    c.save()
    c.translate(x, y)
    c.scale(h / 100, h / 100)
    path(color, 'M-2 0L0 -100L2 0Z')
    for (let j = 0; j < 10; j++) {
      const w = 3 + j * 1.55
      path(
        color,
        `M0 ${-100 + j * 8}l${w} 24 -${w * 0.6} -3 2 4 -${w * 0.4 + 2} -3 -${w} 3Z`,
      )
    }
    c.restore()
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -30; x < 1340; x += 7 + layer * 6) {
      pine(
        x,
        566,
        45 +
          rand() * 76 +
          (2 - layer) * 30 +
          Math.pow(Math.abs(x - 640) / 640, 2) * (175 + rand() * 160),
        ['#452656', '#281942', '#140f2d'][layer],
      )
    }
  }
  for (const x of [167, 1113]) {
    c.save()
    c.translate(x, 550)
    path(
      '#100b23',
      'M-9 0L-4 -134H4L9 0ZM-22 -127H22L0 -165ZM-18 -90H18L13 -82H-13Z',
    )
    glow(0, -109, 101, '#ff6633')
    glow(0, -109, 47, '#ffb13c')
    path('#fff3ac', 'M-12 -126H12L9 -94H-9Z')
    path('#602437', 'M-2 -126H2V-94H-2Z')
    c.restore()
  }
}

function bridge(c) {
  const { path } = brushes(c)
  c.fillStyle = '#0c091e'
  c.fillRect(0, 0, 1280, 170)
  for (let i = 0; i < 3; i++) {
    for (let x = (-i % 2) * 42; x < 1280; x += 85) {
      c.fillStyle = ['#503059', '#291b40', '#19132d'][i]
      c.fillRect(x, i * 24, 82, 21)
      c.fillStyle = ['#db8090', '#52365a', '#302043'][i]
      c.fillRect(x, i * 24, 82, i ? 2 : 4)
      path('#140c29', `M${x + 12} ${i * 24}l9 9 -2 6 8 6 -5 -7 3 -5Z`)
    }
  }
  for (let x = 0; x <= 1280; x += 256) {
    path(
      '#211534',
      `M${x - 113} 170q4 -85 74 -94h78q70 9 74 94H81q-8 -60 -81 -67q-73 7 -81 67Z`,
    )
  }
}

function thief(c) {
  const { path, glow } = brushes(c)
  path(
    '#100b22',
    'M40 63L78 64L85 100H65L58 81L51 100H29ZM39 44Q19 40 15 17L40 15Q67 -16 83 25L89 46L75 61L40 54Z',
  )
  path(
    '#44305e',
    'M24 20L43 18Q70 -10 82 29Q57 8 40 42ZM43 56L69 55L79 78L56 72L30 86Z',
  )
  path('#20152f', 'M37 50L70 57L51 77L22 83Z')
  path('#ad204b', 'M46 50C24 57 23 34 0 50C20 46 23 71 50 59Z')
  path('#ff544e', 'M34 46Q59 55 83 46L76 57L52 62L36 55Z')
  glow(67, 38, 20, '#fe724655')
  path('#fff3a3', 'M53 35L64 38L62 42L55 41ZM72 38L80 34L79 40L73 42Z')
}

export function environment(scene, level) {
  const base = scene.add.image(0, 0, 'forest').setOrigin(0)
  const tint = [0xffffff, 0xffffff, 0xffbda5, 0x80dfff, 0xa492ef, 0xff9988][
    level || 0
  ]
  base.setTint(tint)
  // Mirror the forest at its seams. Only the central bridge is a physics platform.
  for (const x of [-world.width, world.width]) {
    scene.add.image(x, 0, 'forest').setOrigin(0).setFlipX(true).setTint(tint)
    scene.add.image(x, world.floor, 'bridge').setOrigin(0).setFlipX(true)
  }
  scene.add.image(0, 0, 'forest').setOrigin(0, 1).setFlipY(true).setTint(tint)
  scene.add
    .image(0, world.height, 'bridge')
    .setOrigin(0)
    .setFlipY(true)
    .setScale(1, 2)
  if (!level || level === 1) return
  const g = scene.add.graphics()
  if (level === 5) {
    g.fillStyle(0x1d0e30).fillCircle(867, 207, 96)
    g.lineStyle(3, 0xffca63).strokeCircle(862, 211, 102)
  }
  for (let i = 0; i < 11; i++) {
    const x = i * 128,
      y = 350 + Math.sin(i * 4) * 46
    if (level === 2) {
      g.fillStyle(0x231330)
        .fillRect(x - 53, y, 108, 220)
        .fillTriangle(x - 66, y, x, y - 75, x + 66, y)
      for (let j = -1; j <= 1; j++)
        g.fillStyle(0xf8ab65).fillRect(x + j * 27 - 5, y + 22, 10, 23)
    } else if (level === 3) {
      g.fillStyle(0x13234b).fillTriangle(
        x - 90,
        0,
        x,
        170 + 70 * Math.sin(i),
        x + 82,
        0,
      )
      g.fillStyle(0x2b77a5).fillTriangle(x - 70, 550, x, y, x + 30, 550)
      g.fillStyle(0x63cee9).fillTriangle(x - 10, 550, x, y, x + 30, 550)
    } else if (level === 4) {
      g.fillStyle(0x211636)
        .fillRect(x - 65, 400, 131, 150)
        .fillRect(x - 39, 340, 78, 65)
      g.fillStyle(0x0d0b23).fillRoundedRect(x - 15, 416, 30, 96, 15)
    } else if (i % 3 === 0) {
      g.fillStyle(0x22122e)
        .fillRect(x, 245, 50, 305)
        .fillRect(x - 18, 222, 86, 28)
      g.fillStyle(0xfbb46c).fillRect(x + 22, 264, 4, 168)
    }
  }
}
