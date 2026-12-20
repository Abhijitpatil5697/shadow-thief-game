import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const mobile of process.env.TOUCH_ONLY ? [true] : [false, true]) {
    const page = await browser.newPage({
      isMobile: mobile,
      hasTouch: mobile,
      viewport: mobile
        ? { width: 844, height: 390 }
        : { width: 1280, height: 720 },
    })
    page.setDefaultTimeout(8000)
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const button = (name) => page.getByRole('button', { name, exact: true })
    const click = async (name) =>
      mobile ? button(name).tap() : button(name).click()
    const canvas = page.locator('canvas')
    await page.goto('http://127.0.0.1:4173/')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
      if (!navigator.serviceWorker.controller)
        await new Promise(
          (resolve) => (navigator.serviceWorker.oncontrollerchange = resolve),
        )
    })
    await page.context().setOffline(true)
    await page.reload()
    await canvas.waitFor()
    await page.waitForTimeout(600)
    await page.screenshot({ path: '/tmp/home' + mobile + '.png' })
    await click('Settings')
    await click('Sound effects On')
    await click('‹ Back')
    await click('Play ▸')
    await button('punch').waitFor()
    await page.waitForTimeout(800)
    await page.screenshot({ path: '/tmp/game' + mobile + '.png' })
    const phase = (name) =>
      page.locator('button[data-phase="' + name + '"]').waitFor()
    if (!mobile) {
      await page.keyboard.down('w')
      await phase('jump')
      await page.keyboard.press('ArrowUp')
      await phase('fall')
      await phase('ground')
      await page.keyboard.up('w')
      await page.keyboard.down('d')
      await page.keyboard.press('ArrowUp')
      await phase('jump')
      await page.keyboard.up('d')
      // Reset enemy distance so the queued-tap check starts outside airborne reach.
      await click('Pause')
      await click('Restart')
      await button('punch').waitFor()
    }
    const viewport = page.viewportSize()
    const bounds = await canvas.boundingBox()
    assert.ok(
      Math.abs(bounds.width - viewport.width) < 2 &&
        Math.abs(bounds.height - viewport.height) < 2,
    )
    if (mobile) await click('punch')
    else await page.keyboard.press('Space')
    await page.getByText(/Punch queued/).waitFor()
    await page
      .getByText('Punch hit · −20 HP · 40/60 left')
      .waitFor({ timeout: 20000 })
    await button('punch').getByText(/\ds/).waitFor()
    if (mobile) {
      const session = await page.context().newCDPSession(page)
      const points = await Promise.all(
        ['right', 'jump', 'punch', 'shield'].map(async (name, id) => {
          const box = await button(name).boundingBox()
          return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 }
        }),
      )
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: points,
      })
      await phase('jump')
      await phase('fall')
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
      await phase('ground')
      await button('shield').getByText(/\ds/).waitFor()
    } else {
      await page.mouse.move(310, 300)
      await page.mouse.down()
      await page.mouse.move(820, 350, { steps: 10 })
      await page.mouse.up()
    }
    await click('Pause')
    await click('Resume')
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await click('Restart')
    await button('punch').waitFor()
    await page.waitForTimeout(500)
    assert.equal(await canvas.count(), 1)
    if (!mobile) {
      await page
        .getByText('Game over', { exact: true })
        .waitFor({ timeout: 60000 })
      const save = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('shadow-thief')),
      )
      assert.ok(save.best > 0 && save.records[0] === save.best)
    } else await click('Pause')
    await click('Home')
    await click('Settings')
    await button('Sound effects Off').waitFor()
    // Returning home mounts a new Phaser instance. Rotate after its canvas exists.
    await canvas.waitFor()
    await page.setViewportSize({ width: 390, height: 844 })
    await page
      .waitForFunction(
        () => {
          const rect = document.querySelector('canvas')?.getBoundingClientRect()
          return (
            rect &&
            Math.abs(rect.width - 390) < 2 &&
            Math.abs(rect.height - 219) < 2
          )
        },
        undefined,
        { polling: 100 },
      )
      .catch(async (error) => {
        console.log(
          await page.evaluate(() => [
            innerWidth,
            innerHeight,
            ...['main', '.stage', 'canvas'].map((s) =>
              document.querySelector(s)?.getBoundingClientRect().toJSON(),
            ),
          ]),
        )
        throw error
      })
    const box = await canvas.boundingBox()
    assert.ok(Math.abs(box.width - 390) < 2 && Math.abs(box.height - 219) < 2)
    assert.deepEqual(errors, [])
    console.log(mobile ? 'touch passed' : 'desktop passed')
    await page.close()
  }
} finally {
  await browser.close()
}
