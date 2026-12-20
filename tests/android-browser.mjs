import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 844, height: 390 },
  })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('http://127.0.0.1:4173/')
  const tap = (name) => page.getByRole('button', { name, exact: true }).tap()
  const dispatch = (name) =>
    page.evaluate(
      (n) => window.dispatchEvent(new Event(n, { cancelable: true })),
      name,
    )
  await tap('Settings')
  await tap('Privacy policy')
  await page.getByText('Contact', { exact: true }).scrollIntoViewIfNeeded()
  assert.equal(await dispatch('shadow-back'), false)
  await tap('Settings')
  page.once('dialog', (dialog) => dialog.accept())
  await tap('Reset progress')
  await dispatch('shadow-back')
  await page.getByRole('button', { name: /Play.*▸/ }).tap()
  await page.locator('footer[data-action=idle]').waitFor()
  await dispatch('shadow-background')
  await tap('Resume')
  await page
    .getByRole('button', { name: 'Resume' })
    .waitFor({ state: 'hidden' })
  await dispatch('shadow-back')
  await tap('Home')
  await page.getByText('Levels', { exact: true }).waitFor()
  assert.equal(await dispatch('shadow-back'), true)
  assert.deepEqual(errors, [])
  console.log('Privacy, reset, background and Back passed')
} finally {
  await browser.close()
}
