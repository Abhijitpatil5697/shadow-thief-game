import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1280, height: 720 },
  })
  const shot = (name) =>
    page.screenshot({
      path: 'release/play-store/screenshots/' + name + '.png',
    })
  const open = async () => {
    await page.goto('http://127.0.0.1:4173/')
    await page.waitForTimeout(1200)
  }
  await open()
  await shot('01-home')
  await page.evaluate(() =>
    localStorage.setItem(
      'shadow-thief',
      JSON.stringify({ version: 2, unlocked: 5 }),
    ),
  )
  for (const [level, name] of [
    [0, '03-forest'],
    [2, '06-shadows'],
    [4, '07-eclipse'],
  ]) {
    await page.reload()
    await page.getByText('Levels', { exact: true }).tap()
    if (!level) await shot('02-levels')
    await page.locator('button.row').nth(level).tap()
    await page.locator('footer[data-action=idle]').waitFor()
    await page.waitForTimeout(2300)
    await shot(name)
    if (!level) {
      for (const move of ['punch', 'kick']) {
        await page.getByRole('button', { name: move, exact: true }).tap()
        await page
          .locator('footer[data-action=' + move + ']')
          .waitFor({ timeout: 3000 })
        await shot(move === 'punch' ? '04-punch' : '05-kick')
        await page.waitForTimeout(600)
      }
      console.log(
        await page.evaluate(async () => {
          const start = performance.now()
          for (let i = 0; i < 120; i++) await new Promise(requestAnimationFrame)
          return {
            elapsedMs: performance.now() - start,
            heap: performance.memory.usedJSHeapSize,
          }
        }),
      )
    }
  }
} finally {
  await browser.close()
}
