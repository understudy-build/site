import { expect, test } from '@playwright/test'

const post = '/blog/2026/runway-video-pipeline#fig-02'
const name = 'How two detections change nine portraits'

test('two neighboring picks move the crop of a correctly detected frame', async ({
  page,
}) => {
  await page.goto(post)
  const review = page.getByRole('figure', { name })
  const crops = review.getByRole('img')
  const result = review.getByRole('status')
  const model52 = review.getByRole('button', {
    name: /model in frame 52, confidence 0.905/,
  })
  await expect(model52).toHaveAttribute('aria-pressed', 'false')
  await expect(result).toHaveText('Frame 53 sits 124 px too far left.')
  await expect(crops).toHaveAccessibleName(
    /Frame 48: 2 pixels left.*Frame 53: 124 pixels left.*Frame 56: 55 pixels left/,
  )
  await model52.click()
  await expect(result).toHaveText('Frame 53 sits 64 px too far left.')
  await expect(crops).toHaveAccessibleName(/Frame 48: aligned.*Frame 54: 83 pixels left/)
  await review.getByRole('button', { name: /model in frame 54/ }).press('Enter')
  await expect(result).toContainText('All nine crops line up.')
  await expect(crops).toHaveAccessibleName(
    Array.from({ length: 9 }, (_, i) => `Frame ${48 + i}: aligned`).join('. '),
  )
  await expect(review.getByText('Before review')).toBeVisible()
  await review.getByRole('button', { name: /guest in frame 52/ }).click()
  await expect(result).toHaveText('Frame 53 sits 60 px too far left.')
  await review.getByRole('button', { name: 'Reset' }).click()
  await expect(result).toHaveText('Frame 53 sits 124 px too far left.')
  await expect(model52).toHaveAttribute('aria-pressed', 'false')
})

test.describe('touch review', () => {
  test.use({
    viewport: { width: 320, height: 810 },
    reducedMotion: 'reduce',
    hasTouch: true,
  })
  test('the scores fit and both subjects are reachable on a phone', async ({ page }) => {
    await page.goto(post)
    const review = page.getByRole('figure', { name })
    await expect(review.getByRole('button', { name: /model in frame 54/ })).toBeVisible()
    for (const score of ['0.930', '0.905', '0.934', '0.926']) {
      const label = review.getByText(score)
      await expect(label).toBeVisible()
      expect(
        await label.evaluate((el) => {
          const text = document.createRange()
          text.selectNodeContents(el)
          return text.getClientRects().length
        }),
      ).toBe(1)
    }
    await review.getByRole('button', { name: /model in frame 54/ }).tap()
    await review.getByRole('button', { name: /model in frame 52/ }).tap()
    await expect(review.getByRole('status')).toContainText('All nine crops line up.')
    expect(await review.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  })
})

test.describe('static contact sheet', () => {
  test.use({ javaScriptEnabled: false })
  test('the initial result and its cause are legible without controls', async ({
    page,
  }) => {
    await page.goto(post)
    const review = page.getByRole('figure', { name })
    await expect(review.getByText('YOLO picked the guest in both frames.')).toBeVisible()
    await expect(
      review.getByRole('img', { name: /Frame 53: 124 pixels left/ }),
    ).toBeVisible()
    await expect(review.getByRole('button')).toHaveCount(0)
  })
})
