import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 844, height: 390 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Unlock the move set in this disposable browser context only.
  await page.addInitScript(() =>
    localStorage.setItem(
      'shadow-thief',
      JSON.stringify({ version: 2, unlocked: 5 }),
    ),
  )
  await page.goto('http://127.0.0.1:4173/')
  const tap = (name) => page.getByRole('button', { name, exact: true }).tap()
  const action = (name) =>
    page
      .locator('footer[data-action="' + name + '"]')
      .waitFor({ timeout: 5000 })
  await tap('Levels')
  await page.getByText(/The First Shadow/).tap()
  await action('idle')
  const boxes = await page
    .locator('footer button')
    .evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().toJSON()))
  assert.equal(boxes.length, 12)
  assert.ok(boxes.every((b) => b.x >= 0 && b.right <= 844 && b.bottom <= 390))
  await tap('dodge')
  await action('dodge')
  await action('idle')
  await tap('jump')
  await action('jump')
  await tap('kick')
  await action('jumpKick')
  await action('idle')
  for (const move of ['blade', 'blast', 'shield']) {
    await tap(move)
    await action(move)
    await action('idle')
  }
  // Earlier attacks can kill the right-hand hunter. Start the combo with
  // a fresh target so CPU timing cannot leave the punch waiting out of range.
  await tap('Pause')
  await tap('Restart')
  await action('idle')
  await tap('punch')
  await action('punch')
  await tap('kick')
  await action('kick')
  assert.deepEqual(errors, [])
  console.log('Mobile actions and controls passed')
} finally {
  await browser.close()
}
