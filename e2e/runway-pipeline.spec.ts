import { expect, test } from '@playwright/test'

const post = '/blog/2026/runway-video-pipeline#fig-01'
const name = 'The runway video pipeline'

test('a box fix reuses landscape frames, while a re-export also reuses the portrait crops', async ({
  page,
}) => {
  await page.goto(post)
  const pipeline = page.getByRole('figure', { name })
  const drawing = pipeline.getByRole('img')
  await pipeline.getByRole('button', { name: 'Box fix' }).click()
  await expect(drawing).toContainText('Saved frames')
  await expect(drawing).toContainText('Edit box')
  await expect(pipeline).toContainText('crop the frames again')
  await pipeline.getByRole('button', { name: 'Re-export' }).press('Enter')
  await expect(drawing).toContainText('Saved crops')
  await expect(drawing).toContainText('Trim audio')
  await expect(pipeline).toContainText('merge the trimmed audio')
  await pipeline.getByRole('button', { name: 'New look' }).click()
  await expect(drawing).toContainText('Review boxes')
  await expect(pipeline).toContainText('YOLO detection and gap filling')
})

test.describe('narrow static pipeline', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } })
  test('the complete path is legible without scripts', async ({ page }) => {
    await page.goto(post)
    const pipeline = page.getByRole('figure', { name })
    const drawing = pipeline.getByRole('img', { name: /Audio bypasses the crop/ })
    await expect(drawing).toBeVisible()
    await expect(drawing).toContainText('Cut one look')
    await expect(drawing).toContainText('Encode MP4')
    expect(
      await pipeline.evaluate((figure) => figure.scrollWidth - figure.clientWidth),
    ).toBe(0)
  })
})
