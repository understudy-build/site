import { expect, test } from '@playwright/test'

for (const study of ['figure', 'minimal-map-charts']) {
  test(`${study} draws only on hover and respects reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 640 })
    await page.goto('/')
    const studies = page.getByRole('region', { name: 'Studies' })
    const card = studies.getByRole('link', { name: study, exact: true })
    await expect(card).toHaveAttribute(
      'href',
      `https://github.com/understudy-build/${study}`,
    )
    const moving = () =>
      card.evaluate((link) =>
        link
          .querySelector('svg')!
          .getAnimations({ subtree: true })
          .some((a) => a.playState === 'running'),
      )
    await card.scrollIntoViewIfNeeded()
    expect(await moving()).toBe(false)
    await card.focus()
    expect(await moving()).toBe(false)
    await card.hover()
    await expect.poll(moving).toBe(true)
    await page.mouse.move(0, 0)
    await expect.poll(moving).toBe(false)
    await card.hover()
    await expect.poll(moving).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(moving).toBe(false)
    await page.mouse.move(0, 0)
    await card.hover()
    expect(await moving()).toBe(false)
  })
}

// The study tests load the top of the page: a smooth scroll to #studies would pull the card
// from under the pointer mid-hover.
test('Figure retraces the sphere and fades back to the full drawing on exit', async ({
  page,
}) => {
  await page.goto('/')
  const card = page.getByRole('link', { name: 'figure', exact: true })
  const sphere = card.locator('[data-sphere]')
  await card.hover()
  await expect(sphere).toHaveCSS('opacity', '0.14')
  // Inspect the rim near the beginning and end of its second stroke.
  const offsets = await card.evaluate((link) => {
    const rim = link.querySelectorAll('[data-start="0"]')[1]
    const [trace] = rim.getAnimations()
    const cycle = Number(trace.effect!.getTiming().duration)
    return [0.02, 0.25].map((progress) => {
      trace.currentTime = cycle * (1 + progress)
      return parseFloat(getComputedStyle(rim).strokeDashoffset)
    })
  })
  expect(offsets[0]).toBeGreaterThan(0.9)
  expect(offsets[1]).toBe(0)
  await page.mouse.move(0, 0)
  await card.hover()
  await expect(sphere).toHaveCSS('opacity', '0.14')
  await page.mouse.move(0, 0)
  await expect(sphere).toHaveCSS('opacity', '1')
  await expect(card.locator('[data-start="0"]')).toHaveCount(1)
})

test('Fx keeps swapping on hover and seats the incoming pane on exit', async ({
  page,
}) => {
  await page.goto('/')
  const card = page.getByRole('link', { name: 'fx', exact: true })
  const database = card.locator('[data-provider="database"]')
  const memory = card.locator('[data-provider="memory"]')
  await expect(database).toHaveCSS('opacity', '1')
  await expect(memory).toHaveCSS('opacity', '0')
  await card.hover()
  const position = () => memory.evaluate((pane) => getComputedStyle(pane).transform)
  await expect.poll(position, { intervals: [50] }).not.toBe('none')
  await expect.poll(position, { intervals: [50] }).toBe('none')
  await expect(database).toHaveCSS('opacity', '0')
  await expect(memory).toHaveCSS('opacity', '1')
  await expect.poll(position, { intervals: [50] }).not.toBe('none')
  await page.mouse.move(0, 0)
  await expect(memory).toHaveCSS('opacity', '0')
  await expect(database).toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await card.hover()
  expect(
    await card.evaluate(
      (link) => link.querySelector('svg')!.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0)
})

test('mini-fsm loops around the route and settles on the next node on exit', async ({
  page,
}) => {
  await page.goto('/')
  const card = page.getByRole('link', { name: 'mini-fsm', exact: true })
  const marker = card.locator('[data-route]')
  const distance = () =>
    marker.evaluate((node) => parseFloat(getComputedStyle(node).offsetDistance))
  await card.hover()
  const poll = { intervals: [40] }
  await expect.poll(distance, poll).toBeGreaterThan(80)
  await expect.poll(distance, poll).toBeLessThan(25)
  await page.mouse.move(0, 0)
  await expect(marker).toHaveCSS('offset-distance', '25%')
  await expect.poll(() => marker.evaluate((node) => node.getAnimations().length)).toBe(0)
  await card.hover()
  await expect.poll(distance, poll).toBeGreaterThan(25)
  await page.mouse.move(0, 0)
  await expect(marker).toHaveCSS('offset-distance', '50%')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await card.hover()
  expect(await marker.evaluate((node) => node.getAnimations().length)).toBe(0)
})

test('the globe keeps its longitude between hovers', async ({ page }) => {
  await page.goto('/')
  const card = page
    .getByRole('region', { name: 'Studies' })
    .getByRole('link', { name: 'minimal-map-charts', exact: true })
  const longitude = () => card.locator('#earth-countries').getAttribute('d')
  const initial = await longitude()
  await card.hover()
  // Move a quarter turn into the second day before leaving the card.
  await card.evaluate((link) => {
    const [spin] = link.querySelector('svg')!.getAnimations({ subtree: true })
    spin.currentTime = Number(spin.effect!.getComputedTiming().duration) * 1.25
  })
  await expect.poll(longitude).not.toBe(initial)
  await page.mouse.move(0, 0)
  const stopped = await longitude()
  await card.evaluate(async (link) => {
    const animations = link.querySelector('svg')!.getAnimations({ subtree: true })
    await Promise.all(animations.map((animation) => animation.finished))
  })
  expect(stopped).not.toBe(initial)
  expect(await longitude()).toBe(stopped)
  await card.hover()
  await expect.poll(longitude).not.toBe(stopped)
})

test('a reader can look up a collision, a missing key and a different bucket', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/blog/2020/the-hashtable#fig-01')
  const lookup = page.getByRole('figure', { name: 'Hash table lookup' })
  await expect(lookup).toBeInViewport()
  const result = lookup.getByRole('status')
  await expect(result).toContainText('get("rat") → 17')
  await lookup.getByRole('button', { name: 'art' }).click()
  await expect(result).toContainText('get("art") → 42')
  await lookup.getByRole('button', { name: 'tar' }).click()
  await expect(result).toContainText('get("tar") → null')
  await expect(lookup.getByRole('img')).toHaveAccessibleName(
    /Bucket 21. art maps to 42, rat maps to 17/,
  )
  const key = lookup.getByRole('textbox', { name: 'Key' })
  await key.fill('dog')
  await expect(result).toContainText('get("dog") → 8')
  await expect(lookup.getByRole('img')).toHaveAccessibleName(/Bucket 46/)
  await key.clear()
  await expect(lookup.getByRole('img')).toHaveAccessibleName('Bucket 0. Empty.')
  await key.fill('<script>'.repeat(10))
  await expect(result).toContainText('get("<script><script><script>") → null')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toEqual(320)
})

test.describe('static illustrations', () => {
  test.use({ javaScriptEnabled: false })
  test('readers can see the hash collision without JavaScript', async ({ page }) => {
    await page.goto('/blog/2020/the-hashtable#fig-01')
    const lookup = page.getByRole('figure', { name: 'Hash table lookup' })
    await expect(lookup.getByRole('img')).toBeInViewport()
    await expect(lookup.getByRole('img')).toHaveAccessibleName(
      /Bucket 21. art maps to 42, rat maps to 17/,
    )
    await expect(lookup.getByRole('status')).toContainText('get("rat") → 17')
  })
})
