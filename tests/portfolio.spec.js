const { test, expect } = require('@playwright/test')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')

const url = pathToFileURL(resolve(__dirname, '../index.html')).href
test.beforeEach(async ({ page }) => {
  await page.goto(url)
  await expect(page.locator('#ink path').first()).toBeAttached()
})
test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([])
})

test('the intro writes the title, then the pen draws and changes ink', async ({ page }) => {
  await expect(page.locator('nav')).toHaveClass(/on/, { timeout: 15000 })
  const word = page.locator('#word')
  const original = await word.evaluate((canvas) => canvas.toDataURL())
  expect(
    await word.evaluate((canvas) =>
      canvas
        .getContext('2d')
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.some((value) => value > 0),
    ),
  ).toBe(true)
  await page.mouse.move(80, 250)
  await page.mouse.down()
  await page.mouse.move(220, 290, { steps: 8 })
  await page.mouse.up()
  await page.locator('#clear').click()
  await expect(page.locator('#clear')).toBeHidden()
  await page.locator('#dip').click()
  await expect(page.locator('#surface')).toHaveAttribute('fill', '#2343c4')
  expect(await word.evaluate((canvas) => canvas.toDataURL())).toBe(original)
})

test('scrolling completes and rewinds the drawing after a resize', async ({ page }) => {
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await expect(page.locator('#seal')).toHaveClass(/on/)
  await expect(page.locator('#grid .reveal.on')).toHaveCount(3)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() => page.locator('#word').evaluate((canvas) => canvas.width))
    .toBeLessThan(390)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(page.locator('#seal')).not.toHaveClass(/on/)
  await expect(page.locator('#grid .reveal.on')).toHaveCount(0)
})

test.describe('mobile with reduced motion', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  test('links, illustrations and project details are available without animation', async ({
    page,
  }) => {
    await expect(page.locator('#pen')).toBeHidden()
    await expect(page.locator('#seal')).toHaveClass(/on/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await page.locator('a[href="#work"].btn').click()
    await expect(page.locator('#grid .card')).toHaveCount(3)
    expect(
      await page
        .locator('#grid img')
        .evaluateAll((images) => images.every((img) => img.naturalWidth > 0)),
    ).toBe(true)
    await expect(page.locator('#grid a')).toHaveAttribute(
      'href',
      'https://github.com/bhavani-sankara/SignalSafe',
    )
    for (const card of await page.locator('#grid button').all()) {
      await card.click()
      await expect(page.getByRole('dialog')).toHaveAccessibleName(
        await card.locator('h3').textContent(),
      )
      await page.getByRole('button', { name: 'Close' }).click()
    }
    await expect(page.locator('#contact .btn')).toHaveAttribute('href', /^mailto:/)
  })
})
