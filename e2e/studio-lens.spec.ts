import { expect, test } from '@playwright/test'

const post = '/blog/2026/filming-software-with-a-320-fps-gpu-studio#studio-lens'

test('dragging a probe into the sharp band skips blur as the iris closes', async ({
  page,
}) => {
  await page.goto(post)
  const lens = page.getByRole('figure', { name: 'Depth of field on a tilted screen' })
  await lens.scrollIntoViewIfNeeded()
  const drawing = lens.getByRole('img', { name: /gold focus plane/ })
  const frame = lens.getByRole('img', { name: /Simulated GPU output/ })
  await lens.getByRole('button', { name: 'Vogel spiral' }).click()
  await expect(drawing).toHaveAccessibleName(/Rows 46–54% skip blur/)
  const box = (await frame.boundingBox())!
  const at = (row: number) => ({
    x: box.width / 2,
    y: (box.height * (22 + 194 * row)) / 240,
  })
  await frame.dragTo(frame, { sourcePosition: at(0.78), targetPosition: at(0.6) })
  await expect(lens.getByRole('slider', { name: 'Probed pixel row' })).toHaveValue('60')
  await expect(lens).toContainText('12 taps')
  await lens.getByRole('slider', { name: 'Aperture f-number' }).press('End')
  await expect(drawing).toHaveAccessibleName(/Rows 32–68% skip blur.*probe is at 60%/)
  await expect(lens).toContainText('0 taps (skipped)')
  await lens.getByRole('slider', { name: 'Focus plane position' }).press('End')
  await expect(drawing).toHaveAccessibleName(/Rows 67–100% skip blur/)
  await expect(lens).toContainText('far focus')
  await expect(lens).toContainText('12 taps')
})
