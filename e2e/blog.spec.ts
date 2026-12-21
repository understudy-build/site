import { expect, test } from '@playwright/test'

test('homepage lists the studies, which link out, and the writing', async ({ page }) => {
  await page.goto('/')
  const studies = page.getByRole('region', { name: 'Studies' })
  const study = studies.getByRole('link', { name: 'mini-fsm', exact: true })
  await expect(study).toHaveAttribute(
    'href',
    'https://github.com/understudy-build/mini-fsm',
  )
  await expect(study).toContainText('OSS')
  const writing = page.getByRole('region', { name: 'Writing' })
  await expect(writing.getByRole('link', { name: 'The Tree', exact: true })).toBeVisible()
  // The newest post is featured above the sections, not repeated in Writing.
  const newest = page.getByRole('link').filter({ hasText: 'Latest' })
  await expect(newest).toHaveCount(1)
  await expect(
    writing.getByRole('link', {
      name: (await newest.getAttribute('aria-label'))!,
      exact: true,
    }),
  ).toHaveCount(0)
})

test('every post card on the homepage shows the drawing of its social card', async ({
  page,
}) => {
  await page.goto('/')
  const writing = page.getByRole('region', { name: 'Writing' })
  const cards = [
    page.getByRole('link').filter({ hasText: 'Latest' }),
    ...(await writing.getByRole('link').all()),
  ]
  expect(cards.length).toBeGreaterThan(20)
  for (const card of cards) {
    // The drawing is decoration: the card keeps its title as its only name.
    await expect(card.getByRole('img', { includeHidden: true, name: /\S/ })).toBeVisible()
    await expect(card.getByRole('img')).toHaveCount(0)
  }
})

test('a post card plays its drawing while hovered, then returns to its still', async ({
  page,
}) => {
  await page.goto('/')
  const card = page.getByRole('link', { name: 'The Stack' })
  const drawing = card.getByRole('img', { includeHidden: true, name: /\S/ })
  const still = await drawing.screenshot()
  const resting = async () => (await drawing.screenshot()).equals(still)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await card.hover()
  expect(await resting()).toBe(true)
  await page.mouse.move(0, 0)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await card.hover()
  await expect.poll(resting).toBe(false)
  await page.mouse.move(0, 0)
  await expect.poll(resting).toBe(true)
})

test('passing the cursor over a card on the way to another does not start its animation', async ({
  page,
}) => {
  await page.goto('/')
  const studies = page.getByRole('region', { name: 'Studies' })
  const passedStudy = studies.getByRole('link', { name: 'fx', exact: true })
  const targetStudy = studies.getByRole('link', { name: 'mini-fsm', exact: true })
  await passedStudy.scrollIntoViewIfNeeded()

  const passedDrawing = passedStudy.getByRole('img', { includeHidden: true, name: /\S/ })
  const targetDrawing = targetStudy.getByRole('img', { includeHidden: true, name: /\S/ })
  const passedStill = await passedDrawing.screenshot()
  const targetStill = await targetDrawing.screenshot()

  const passedBox = (await passedStudy.boundingBox())!
  const targetBox = (await targetStudy.boundingBox())!
  const y = passedBox.y + passedBox.height / 2

  await page.mouse.move(passedBox.x - 10, y)
  await page.mouse.move(targetBox.x + targetBox.width / 2, y, { steps: 10 })

  await expect
    .poll(async () => (await targetDrawing.screenshot()).equals(targetStill))
    .toBe(false)
  expect((await passedDrawing.screenshot()).equals(passedStill)).toBe(true)

  const post = page.getByRole('link', { name: 'The Stack', exact: true })
  await post.scrollIntoViewIfNeeded()
  const postDrawing = post.getByRole('img', { includeHidden: true, name: /\S/ })
  const postStill = await postDrawing.screenshot()
  const postBox = (await post.boundingBox())!
  const postY = postBox.y + postBox.height / 2

  await page.mouse.move(postBox.x - 10, postY)
  await page.mouse.move(postBox.x + postBox.width + 10, postY, { steps: 10 })
  await expect(post.locator('[data-pass]')).toHaveCount(0)
  expect((await postDrawing.screenshot()).equals(postStill)).toBe(true)
})

test('posts remain readable and navigable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('link', { name: /GraphQL Typeguards/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'GraphQL Typeguards',
  )
  await context.close()
})

test('site logos stay beside the first word of a wrapped link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/blog/2026/the-joy-of-building-something-you-find-beautiful')
  const link = page.getByRole('link', {
    name: 'Linear’s announcement video',
    exact: true,
  })
  await expect(link).toHaveAttribute(
    'href',
    'https://x.com/linear/status/2131091159145697612',
  )
  const logo = link.locator('svg')
  await expect(logo).toBeVisible()
  await expect(logo).toHaveAttribute('aria-hidden', 'true')
  await page.evaluate(() => document.fonts.ready)
  const aligned = await link.evaluate((anchor) => {
    const icon = anchor.querySelector('svg')!.getBoundingClientRect()
    const label = document.createRange()
    label.selectNodeContents(anchor.lastChild!)
    const firstLine = label.getClientRects()[0]!
    return (
      icon.right <= firstLine.left &&
      icon.bottom > firstLine.top &&
      icon.top < firstLine.bottom
    )
  })
  expect(aligned).toBe(true)
})

test('accordion demo becomes interactive when scrolled into view', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('link', { name: 'The compound component pattern', exact: true })
    .click()
  const toggle = page.getByRole('button', { name: 'Other posts that might interest you' })
  await toggle.scrollIntoViewIfNeeded()
  await page
    .locator('astro-island[ssr]')
    .filter({ has: toggle })
    .waitFor({ state: 'detached' })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(
    page.getByRole('link', { name: /How to build a datepicker/ }).first(),
  ).toBeVisible()
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

for (const width of [1280, 390]) {
  test(`datepicker hydrates and selects a date at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.clock.setFixedTime(new Date('2030-06-15T12:00:00Z'))
    if (width === 390) {
      await page.goto('/')
      await page
        .getByRole('link', {
          name: 'How to build a datepicker from scratch',
          exact: true,
        })
        .click()
    } else {
      await page.goto('/blog/2022/how-to-build-datepicker')
    }
    const input = page.getByLabel('Your birthday', { exact: true })
    await input.scrollIntoViewIfNeeded()
    await page
      .locator('astro-island[ssr]')
      .filter({ has: input })
      .waitFor({ state: 'detached' })
    await expect(input).toHaveValue('')
    await input.click()
    await page.getByRole('button', { name: '6/20/2030', exact: true }).click()
    await expect(input).toHaveValue('Thursday, 20 June 2030')
  })
}

test('table of contents labels and tracks the active section', async ({ page }) => {
  await page.goto('/blog/2022/the-tree')

  const links = page.locator('.rail [data-toc-link]')
  const labels = (await links.allTextContents()).map((label) => label.trim())

  expect(labels).toContain('What is a Tree?')

  await page.evaluate(() => {
    const heading = document.getElementById('get-method')
    if (!(heading instanceof HTMLElement)) throw new Error('Get method heading not found')

    window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 40)
  })

  await expect(
    page.locator('.rail').getByRole('link', { name: 'Get method', exact: true }),
  ).toHaveClass(/is-active/)
})

test('figure tabs link to their figure', async ({ page }) => {
  await page.goto(
    '/blog/2026/shipping-a-2-0-redesigning-10-years-old-product-one-milestone-at-a-time',
  )
  await page.getByRole('link', { name: 'fig. 03', exact: true }).click()
  await expect(page).toHaveURL(/#fig-03$/)
  await expect(
    page.getByRole('figure', {
      name: 'From the first milestone to general availability',
    }),
  ).toBeInViewport()
})

test('reading progress fills as the article scrolls', async ({ page }) => {
  await page.goto('/blog/2022/the-tree')
  const progress = page
    .locator('.rail')
    .getByRole('progressbar', { name: 'Reading progress' })
  await expect(progress).toHaveAttribute('aria-valuenow', '0')

  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  )

  await expect(progress).toHaveAttribute('aria-valuenow', '100')
})

test('reading progress stays inside the rail on posts with many sections', async ({
  page,
}) => {
  await page.goto('/blog/2021/retraining-web-development-online')
  const rail = await page.locator('.rail').boundingBox()
  const progress = await page
    .locator('.rail')
    .getByRole('progressbar', { name: 'Reading progress' })
    .evaluate((bar) => ({
      right: bar.getBoundingClientRect().right,
      overflow: bar.scrollWidth - bar.clientWidth,
    }))

  expect(progress.overflow).toBe(0)
  expect(progress.right).toBeLessThanOrEqual(rail!.x + rail!.width)
})

test('chart data tables do not scroll the page sideways on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/blog/2026/deprecation-policy')
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(width.scroll).toBe(width.client)
})

test('card category tabs stay on one line within their cards across narrow viewports', async ({
  page,
}) => {
  for (const width of [390, 641]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    const result = await page.evaluate(() => {
      const mainRight = document.querySelector('main')!.getBoundingClientRect().right
      return {
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
        issues: [...document.querySelectorAll('main a[aria-label]')]
          .map((card) => {
            const bounds = card.getBoundingClientRect()
            const tabs = [...card.querySelectorAll('.tab')]
            const items = [...card.querySelectorAll('.tab, .tag')]
            return {
              title: card.getAttribute('aria-label'),
              cardOverflow: Math.round(bounds.right - mainRight),
              tabOverflow: Math.round(
                Math.max(...items.map((el) => el.getBoundingClientRect().right), 0) -
                  bounds.right,
              ),
              tabHeight: Math.round(
                Math.max(...tabs.map((el) => el.getBoundingClientRect().height), 0),
              ),
            }
          })
          .filter(
            ({ cardOverflow, tabOverflow, tabHeight }) =>
              cardOverflow > 1 || tabOverflow > 1 || tabHeight > 23,
          ),
      }
    })
    expect(result.scroll).toBe(result.client)
    expect(result.issues).toEqual([])
  }
})

test('mobile contents opens to section links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/blog/2022/the-tree')
  const details = page.locator('details')
  await details.getByText('On this page', { exact: true }).first().click()
  await expect(details).toHaveAttribute('open', '')
  await expect(
    details.getByRole('link', { name: 'Get method', exact: true }),
  ).toBeVisible()
})

test('hero metadata, adjacent posts and copy use the article content', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/blog/2022/the-tree')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Tree')
  await expect(page.locator('.meta-row')).toContainText('Dec 23, 2022')
  await expect(page.locator('.meta-row')).toContainText('Reading time')
  await expect(
    page.getByRole('navigation', { name: 'Adjacent posts' }).getByRole('link').first(),
  ).toHaveAttribute('href', '/blog/2022/compound-component-pattern')
  const code = page.locator('pre code').first()
  const expected = await code.textContent()
  await page.getByRole('button', { name: 'Copy', exact: true }).first().click()
  await expect(
    page.getByRole('button', { name: 'Copy', exact: true }).first(),
  ).toHaveText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected)
})

test('french posts render at localized urls', async ({ page }) => {
  await page.goto('/fr/blog/2021/retraining-web-development-online')

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Reconversion dans une carrière de développeur web',
  )
  await expect(page.getByRole('link', { name: 'English', exact: true })).toHaveAttribute(
    'href',
    '/blog/2021/retraining-web-development-online',
  )
})
