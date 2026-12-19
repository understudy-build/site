import { expect, test } from '@playwright/test'

const post = '/blog/2026/filming-software-with-a-320-fps-gpu-studio'
const panel = 'Four GPU render passes'

test('rotating a texture preserves its sampled row and mip dimensions', async ({
  page,
}) => {
  await page.goto(post)
  const figure = page.getByRole('figure', { name: panel })
  await figure.scrollIntoViewIfNeeded()
  const row = figure.getByRole('slider', { name: 'Row' })
  await row.press('Home')
  const result = figure.getByRole('status')
  await expect(result).toHaveText('5.50 px')
  const stage = figure.getByRole('slider', { name: 'Drag to rotate' })
  await stage.press('Home')
  await expect(stage).toHaveAttribute('aria-valuenow', '0')
  await stage.dragTo(stage, {
    sourcePosition: { x: 50, y: 80 },
    targetPosition: { x: 210, y: 80 },
  })
  await expect(stage).toHaveAttribute(
    'aria-valuetext',
    /^[1-9]\d*° · Signed blur · 5.50 px$/,
  )
  await figure.getByRole('button', { name: /Mips/ }).click()
  await figure.getByRole('slider', { name: 'Level' }).press('End')
  await expect(result).toHaveText('60 × 33')
  await expect(figure).toContainText('1,980 pixels')
  await figure.getByRole('slider', { name: 'Explode' }).press('Home')
  await stage.press('ArrowLeft')
  await expect(stage).toHaveAttribute('aria-valuetext', /Level 5 · 60 × 33/)
  await figure.getByRole('button', { name: /Scene/ }).click()
  await expect(result).toHaveText('5.50 px')
})

test.describe('compact GPU drawings', () => {
  test.use({ viewport: { width: 320, height: 820 }, reducedMotion: 'reduce' })
  test('the blur disc lets readers inspect skipped and wide samples on a phone', async ({
    page,
  }) => {
    await page.goto(post)
    const figure = page.getByRole('figure', { name: panel })
    await figure.scrollIntoViewIfNeeded()
    await figure.getByRole('button', { name: /Bokeh/ }).click()
    const radius = figure.getByRole('slider', { name: 'Radius', exact: true })
    await radius.press('Home')
    await expect(figure).toContainText('skips sampling')
    await figure.getByRole('slider', { name: 'Drag to change radius' }).press('End')
    await expect(radius).toHaveAttribute('aria-valuetext', '18.0 px')
    await expect(figure).toContainText('28 samples')
    await figure.getByRole('button', { name: 'Next' }).click()
    await expect(figure.getByRole('status')).toHaveText('16 → 6 bytes')
    expect(await figure.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  })
})

test.describe('static GPU drawing', () => {
  test.use({ javaScriptEnabled: false })
  test('the separated channels explain the packed alpha value without JavaScript', async ({
    page,
  }) => {
    await page.goto(post)
    const figure = page.getByRole('figure', { name: panel })
    await expect(
      figure.getByRole('img', { name: /signed blur stored in alpha/ }),
    ).toBeVisible()
    await expect(figure.getByRole('status')).toHaveText('-2.20 px')
  })
})
