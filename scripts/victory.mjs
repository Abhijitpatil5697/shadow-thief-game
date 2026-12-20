import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1280, height: 720 },
  })
  await page.goto('http://127.0.0.1:4173/')
  await page.evaluate(() =>
    localStorage.setItem(
      'shadow-thief',
      JSON.stringify({ version: 2, unlocked: 5 }),
    ),
  )
  await page.reload()
  await page.getByText('Levels', { exact: true }).tap()
  await page.locator('button.row').first().tap()
  await page.locator('footer[data-action=idle]').waitFor()
  for (const key of ['Space', 'z', 'c', 'b', 'f']) await page.keyboard.down(key)
  await page
    .getByText('Next level', { exact: true })
    .waitFor({ timeout: 50000 })
  await page.screenshot({
    path: 'release/play-store/screenshots/08-victory.png',
  })
} finally {
  await browser.close()
}
