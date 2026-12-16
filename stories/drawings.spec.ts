import { expect, test, type Page } from '@playwright/test'

function openStory(page: Page, id: string) {
  return page.goto('/iframe.html?viewMode=story&id=' + id)
}

test('the numbered gallery keeps independent figures on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await openStory(page, 'gallery--technical-drawings')
  await page.getByRole('link', { name: 'fig. 02' }).click()
  await expect(page).toHaveURL(/#fig-02$/)
  await page.getByRole('button', { name: 'dog / god' }).click()
  await expect(page.getByText(/same character sum/)).toContainText('bucket 46')
  await expect(page.getByRole('button', { name: 'art / rat' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await expect(page.getByText(/oldest item/)).toContainText('05')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
})

test('the queue wraps and blocks writes when full and reads when empty', async ({
  page,
}) => {
  await openStory(page, 'illustrations-data-structures--circular-queue')
  const write = page.getByRole('button', { name: /Enqueue/ })
  const read = page.getByRole('button', { name: /Dequeue/ })
  for (let i = 0; i < 3; i++) await write.click()
  await expect(write).toBeDisabled()
  for (let i = 0; i < 3; i++) await read.click()
  await expect(page.getByText(/oldest item at 00/)).toBeVisible()
  await page.getByRole('button', { name: 'Detail' }).click()
  await expect(page.getByText('(07 + 1) mod 8 = 00')).toBeVisible()
  for (let i = 0; i < 5; i++) await read.click()
  await expect(read).toBeDisabled()
  await expect(write).toBeEnabled()
})

test('a shorter payment path and a sequence step change the explanation', async ({
  page,
}) => {
  await openStory(page, 'diagrams-families--state-machine')
  await page.getByRole('button', { name: 'paying', exact: true }).click()
  await expect(page.getByText('idle → paying → idle', { exact: true })).toBeVisible()
  await openStory(page, 'diagrams-families--sequence')
  await page.getByRole('button', { name: /Step 6/ }).click()
  await expect(page.getByText('PR build → Chunk 42 → Preview tab')).toBeVisible()
})

test('the pipeline stops at the last pass', async ({ page }) => {
  await openStory(page, 'diagrams-families--gpu-pipeline')
  const next = page.getByRole('button', { name: 'Next' })
  for (let i = 0; i < 3; i++) await next.click()
  await expect(next).toBeDisabled()
  await expect(page.getByText(/NV12/)).toBeVisible()
})

test('the smallest mip and the blur threshold follow the studio model', async ({
  page,
}) => {
  await openStory(page, 'illustrations-gpu-studio--mip-pyramid')
  await page.getByRole('button', { name: 'Level 5' }).click()
  await expect(page.getByText(/Level 5 holds 1,980 pixels/)).toBeVisible()
  await openStory(page, 'illustrations-gpu-studio--vogel-spiral')
  const radius = page.getByRole('slider', { name: 'Radius' })
  await radius.fill('0.7')
  await expect(page.getByText(/skips sampling/)).toBeVisible()
  await radius.press('ArrowRight')
  await expect(page.getByText(/takes 12 samples/)).toBeVisible()
  await radius.fill('4.5')
  await expect(page.getByText(/takes 20 samples/)).toBeVisible()
})

test('reviewing two detections moves the camera at frame 52', async ({ page }) => {
  await openStory(page, 'charts-blog--camera-path')
  await expect(page.getByText(/Camera 277.5 px/)).toBeVisible()
  await page.getByRole('button', { name: 'Reviewed' }).click()
  await expect(page.getByText(/Camera 384.3 px/)).toBeVisible()
})

test('chart filtering removes a series from the accessible data', async ({ page }) => {
  await openStory(page, 'charts-blog--render-time')
  const label = page.getByRole('columnheader', { name: 'VideoToolbox' })
  await expect(label).toHaveCount(1)
  await page.getByRole('button', { name: /Filter/ }).click()
  await page.getByRole('menuitemcheckbox', { name: 'VideoToolbox' }).click()
  await expect(label).toHaveCount(0)
  await expect(page.getByRole('cell', { name: '165s' })).toHaveCount(1)
})

for (const material of ['ink', 'paper']) {
  test(
    'each Mermaid source has its own accessible drawing on ' + material,
    async ({ page }) => {
      await openStory(
        page,
        'mermaid-blog-diagrams--flowchart&globals=material:' + material,
      )
      const picker = page.getByRole('combobox')
      await expect(picker).toBeVisible()
      const titles = await picker.getByRole('option').allTextContents()
      expect(titles.length).toBeGreaterThan(0)
      for (const title of titles) {
        await picker.selectOption({ label: title })
        await expect(
          page.getByRole('heading', { name: title, exact: true }),
        ).toBeVisible()
        await expect(
          page
            .getByRole('region', { name: 'Diagram' })
            .getByRole('document', { name: title, exact: true }),
        ).toBeVisible()
      }
    },
  )
}
