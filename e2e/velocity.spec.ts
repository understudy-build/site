import { expect, test } from '@playwright/test'

const post = '/blog/2026/velocity-is-a-function-of-trust'

test('the queue moves from writing to verification and shrinks as trust grows', async ({
  page,
}) => {
  await page.goto(post + '#fig-01')
  const figure = page.getByRole('figure', { name: 'The moving bottleneck' })
  const era = figure.getByRole('slider', { name: 'Era' })
  const summary = figure.getByRole('status')
  const rates = summary.getByRole('definition')
  const drawing = figure.getByRole('img')
  await figure.getByRole('button', { name: 'Pause' }).click()
  await figure.getByRole('button', { name: 'Verify' }).click()
  await expect(era).toHaveAttribute('aria-valuetext', 'Verify · Nov 2025')
  await expect(summary).toContainText('pile up at review')
  await expect(rates).toHaveText(['8% of changes', '80% of defects', '1.6% of changes'])
  await expect(drawing).toHaveAccessibleName(
    '19 ideas in. 4 waiting at Verify. 9 shipped.',
  )
  await era.press('Home')
  await expect(figure.getByRole('button', { name: 'Write', pressed: true })).toBeVisible()
  await expect(summary).toContainText('write the code')
  await expect(rates).toHaveText(['16% of changes', '75% of defects', '4% of changes'])
  await expect(drawing).toHaveAccessibleName('7 ideas in. 3 waiting at Write. 1 shipped.')
  await figure.getByRole('button', { name: 'Trust' }).click()
  await expect(era).toHaveAttribute('aria-valuetext', 'Trust · Sep 2026')
  await expect(rates).toHaveText(['6% of changes', '90% of defects', '0.6% of changes'])
  await expect(drawing).toHaveAccessibleName(
    '27 ideas in. 2 waiting at Trust. 21 shipped.',
  )
  await era.press('ArrowRight')
  await expect(era).toHaveAttribute('aria-valuetext', 'Intent? · Hypothetical')
  await expect(drawing).toHaveAccessibleName('31 ideas in. No queue. 27 shipped.')
  await expect(drawing).toContainText('No bottleneck')
  await expect(summary).toContainText('The checks are more complete')
  await expect(rates).toHaveText(['4% of changes', '95% of defects', '0.2% of changes'])
})

test('ideas keep shipping without a queue until the reader replays the timeline', async ({
  page,
}) => {
  await page.goto(post + '#fig-01')
  const figure = page.getByRole('figure', { name: 'The moving bottleneck' })
  const drawing = figure.getByRole('img')
  await figure.getByRole('button', { name: 'Intent?' }).click()
  await expect(drawing).toHaveAccessibleName('33 ideas in. No queue. 29 shipped.')
  await expect(drawing).toHaveAccessibleName('41 ideas in. No queue. 37 shipped.', {
    timeout: 10000,
  })
  await figure.getByRole('button', { name: 'Replay' }).click()
  await expect(drawing).toHaveAccessibleName(/waiting at Write/)
  await expect(drawing).toHaveAccessibleName(/5 waiting at Write/)
  await figure.getByRole('button', { name: 'Pause' }).click()
  await expect(figure.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
})

test('the same change still needs a product decision with every safeguard on', async ({
  page,
}) => {
  await page.goto(post + '#fig-02')
  const figure = page.getByRole('figure', { name: 'The shrinking review surface' })
  const count = figure.getByRole('status')
  const code = figure.getByRole('img')
  await expect(count).toHaveText('3 of 5 left for review')
  const snippets = await code.allTextContents()
  await figure.getByRole('checkbox', { name: 'Types' }).uncheck()
  await figure.getByRole('checkbox', { name: 'Shared dialog' }).uncheck()
  await expect(count).toHaveText('5 of 5 left for review')
  for (const name of ['Types', 'Shared dialog', 'CI lint rule', 'Browser test']) {
    await figure.getByRole('checkbox', { name }).check()
  }
  await expect(count).toHaveText('1 of 5 left for review')
  await expect(
    figure.getByText('For review. Should every subscriber get an email immediately?'),
  ).toBeVisible()
  await expect(code).toHaveCount(5)
  await expect(code.last()).toHaveAccessibleName('await notifyAllSubscribers(post)')
  await expect(code).toHaveText(snippets)
})

test.describe('reading on a phone', () => {
  test.use({ viewport: { width: 320, height: 820 }, reducedMotion: 'reduce' })
  test('the timeline and review questions fit with reduced motion', async ({ page }) => {
    await page.goto(post + '#fig-01')
    const timeline = page.getByRole('figure', { name: 'The moving bottleneck' })
    await expect(
      timeline.getByRole('button', { name: 'Play', exact: true }),
    ).toBeVisible()
    await timeline.getByRole('button', { name: 'Trust' }).click()
    await expect(timeline.getByRole('img')).toHaveAccessibleName(
      '27 ideas in. 2 waiting at Trust. 21 shipped.',
    )
    await timeline.getByRole('button', { name: 'Intent?' }).click()
    await expect(timeline.getByText('No bottleneck')).toBeVisible()
    const review = page.getByRole('figure', { name: 'The shrinking review surface' })
    await review.scrollIntoViewIfNeeded()
    await review.getByRole('checkbox', { name: 'Browser test' }).check()
    await expect(review.getByRole('status')).toHaveText('2 of 5 left for review')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })
    test('the post explains all four eras and the remaining questions', async ({
      page,
    }) => {
      await page.goto(post)
      const timeline = page.getByRole('figure', { name: 'The moving bottleneck' })
      await expect(timeline.getByRole('listitem')).toHaveCount(4)
      await expect(timeline).toContainText('What if clear intent were enough?')
      await expect(timeline).toContainText(
        '0.2% of all changes slip through with a defect',
      )
      const review = page.getByRole('figure', { name: 'The shrinking review surface' })
      await expect(review.getByRole('status')).toHaveText('3 of 5 left for review')
      await expect(review).toContainText(
        'Should every subscriber get an email immediately?',
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    })
  })
})
