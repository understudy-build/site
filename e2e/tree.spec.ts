import { expect, test } from '@playwright/test'

const post = '/blog/2022/the-tree#fig-01'

test('compare depth and breadth at the same yield, then step through a branch', async ({
  page,
}) => {
  await page.goto(post)
  const tree = page.getByRole('figure', { name: 'Tree traversal' })
  const status = tree.getByRole('status')
  const drawing = tree.getByRole('img')
  await expect(status).toHaveText('Depth first, 3 / 7 · yield D')
  await tree.getByRole('button', { name: 'Breadth first' }).click()
  await expect(status).toHaveText('Breadth first, 3 / 7 · yield C')
  await expect(drawing).toHaveAccessibleName(/Visited in order: A, B, C\./)
  await tree.getByRole('button', { name: 'Next' }).click()
  await expect(status).toHaveText('Breadth first, 4 / 7 · yield D')
  await tree.getByRole('button', { name: 'Depth first' }).click()
  await expect(drawing).toHaveAccessibleName(/Visited in order: A, B, D, E\./)
  const fourth = tree.getByRole('radio', { name: 'Depth first, step 4, E' })
  await expect(fourth).toBeChecked()
  await fourth.press('ArrowRight')
  await expect(status).toHaveText('Depth first, 5 / 7 · yield C')
})

test('jump to either end of the traversal on a narrow phone', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 680 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await page.goto(post)
  const tree = page.getByRole('figure', { name: 'Tree traversal' })
  await tree.getByRole('radio', { name: 'Depth first, step 7, G' }).tap()
  await expect(tree.getByRole('img')).toHaveAccessibleName(
    /Visited in order: A, B, D, E, C, F, G\./,
  )
  await expect(tree.getByRole('button', { name: 'Next' })).toBeDisabled()
  await tree.getByRole('radio', { name: 'Breadth first, step 2, B' }).tap()
  const previous = tree.getByRole('button', { name: 'Previous' })
  await previous.tap()
  await expect(previous).toBeDisabled()
  await expect(tree.getByRole('status')).toHaveText('Breadth first, 1 / 7 · yield A')
  expect(await tree.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.close()
})

test('both traversal orders remain readable without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto(post)
  const tree = page.getByRole('figure', { name: 'Tree traversal' })
  await expect(tree.getByRole('link', { name: 'fig. 01' })).toHaveAttribute(
    'href',
    '#fig-01',
  )
  await expect(tree.getByRole('img')).toHaveAccessibleName(/A has children B and C/)
  await expect(tree).toContainText('ABDECFG')
  await expect(tree).toContainText('ABCDEFG')
  await page.close()
})
