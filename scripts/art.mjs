import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
const res = 'android/app/src/main/res/'
async function render(path, w, h, kind) {
  const png = await page.evaluate(
    ([w, h, kind]) => {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const c = canvas.getContext('2d')
      const feature = kind === 'feature',
        overlay = kind === 'foreground',
        splash = kind === 'splash'
      const d = Math.min(w, h)
      if (kind === '') {
        c.beginPath()
        c.roundRect(1, 1, w - 2, h - 2, d * 0.22)
        c.clip()
      }
      if (kind === 'round') {
        c.beginPath()
        c.arc(w / 2, h / 2, d / 2, 0, 2 * Math.PI)
        c.clip()
      }
      const x = feature ? 760 : w / 2
      if (!overlay) {
        const g = c.createRadialGradient(x, h * 0.43, 0, x, h * 0.43, d * 0.72)
        ;[
          '#fefaff',
          '#c099ff',
          '#7031cc',
          '#281451',
          '#0c081c',
          '#080715',
        ].forEach((v, i) => g.addColorStop(i / 5, v))
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        for (let i = 1; i < 160; i++) {
          c.fillStyle = i % 3 ? '#ead4ff88' : '#ffc672'
          c.fillRect((i * 771.17) % w, (i * i * 57.19) % h, d / 360, d / 360)
        }
      }
      c.translate(x, h / 2)
      const s = (d * (overlay ? 0.64 : splash ? 0.56 : feature ? 0.9 : 1)) / 512
      c.scale(s, s)
      const shape = (color, path) => {
        c.fillStyle = color
        c.fill(new Path2D(path))
      }
      if (!overlay) {
        c.fillStyle = '#fff4e2'
        c.beginPath()
        c.arc(0, -49, 174, 0, 7)
        c.fill()
        for (let i = -55; i < 56; i++) {
          const y = 10 + 75 * Math.sin(i * 17) + 48 * Math.cos(i * 3)
          shape('#140b2a99', 'M' + i * 23 + ' ' + y + 'l-42 238h84z')
        }
      }
      shape(
        '#bd96ff',
        'M-260 380L-225 174L-93 92Q-185 -34 -25 -226Q95 -203 144 10L104 103L202 154L289 411Z',
      )
      shape(
        '#090719',
        'M-260 380L-219 178L-80 94Q-169 -34 -22 -218Q92 -196 138 12L91 107L198 159L289 411Z',
      )
      shape(
        '#392169',
        'M-119 18Q-125 -83 -25 -209L11 -171L-39 -135L28 -154Q97 -123 127 0Q62 -88 -17 -71Z',
      )
      shape(
        '#8c59ea',
        'M-110 -35L-30 -188L-60 -99L-15 -128Z M-206 184L-111 147L-185 209L-151 185L-210 250Z',
      )
      shape('#020108', 'M-111 11Q-53 -100 105 -6L60 110H-78Z')
      c.shadowColor = '#ff971e'
      c.shadowBlur = 15 * s
      shape('#fff29d', 'M-93 2L-21 29Q-67 48 -93 2M5 30L72 1Q50 48 5 30')
      c.shadowBlur = 0
      shape(
        '#9a0838',
        'M44 79C162 -36 183 89 297 -104L250 8L308 -19Q270 78 125 97L240 137L71 125Z',
      )
      shape('#ff3548', 'M64 71C180 -36 194 88 291 -95Q248 39 164 36Z')
      shape('#bc0c36', 'M-125 48Q-23 97 109 45L99 99L123 114L-15 178L-133 103Z')
      shape(
        '#ff4242',
        'M-125 48Q-23 97 109 45L-15 113L-104 72L-53 110L-118 83Z',
      )
      shape('#520c38', 'M-99 116L-13 132L101 90L-13 163Z')
      shape('#4d2889', 'M-10 210L147 145L66 210L165 183L-18 282Z')
      if (feature) {
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.textAlign = 'center'
        c.font = 'bold 100px Georgia,serif'
        c.fillStyle = '#fff1c6'
        c.fillText('SHADOW', 277, 229)
        c.fillStyle = '#ffbf62'
        c.fillText('THIEF', 277, 326)
        c.fillRect(122, 360, 310, 2)
      }
      return canvas.toDataURL().split(',')[1]
    },
    [w, h, kind],
  )
  if (kind === 'feature') {
    await page.setViewportSize({ width: w, height: h })
    await page.setContent(
      '<body style="margin:0"><img src="data:image/png;base64,' +
        png +
        '"></body>',
    )
    await page.screenshot({ path })
  } else writeFileSync(path, Buffer.from(png, 'base64'))
}
try {
  for (const [i, name] of [
    'mdpi',
    'hdpi',
    'xhdpi',
    'xxhdpi',
    'xxxhdpi',
  ].entries()) {
    const n = [1, 1.5, 2, 3, 4][i]
    for (const [suffix, size] of [
      ['', 48],
      ['_round', 48],
      ['_foreground', 108],
    ])
      await render(
        res + 'mipmap-' + name + '/ic_launcher' + suffix + '.png',
        size * n,
        size * n,
        suffix.slice(1),
      )
    for (const mode of ['land', 'port'])
      await render(
        res + 'drawable-' + mode + '-' + name + '/splash.png',
        (mode === 'land' ? 640 : 360) * n,
        (mode === 'land' ? 360 : 640) * n,
        'splash',
      )
  }
  await render(res + 'drawable/splash.png', 640, 360, 'splash')
  await render('release/play-store/app-icon.png', 512, 512, 'icon')
  await render('release/play-store/feature-graphic.png', 1024, 500, 'feature')
} finally {
  await browser.close()
}
