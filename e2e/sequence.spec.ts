import { expect, test } from '@playwright/test'

const post =
  '/blog/2026/building-pr-previews-and-improving-dx-in-a-constrained-environment'
const pageFlow = 'Where the page comes from'
const previewFlow = 'Both requests land on the PR build'
const localFlow = 'From pnpm dev to a dev tab'

test('follow the original page requests and jump to a reply', async ({ page }) => {
  await page.goto(post)
  const sequence = page.getByRole('figure', { name: pageFlow })
  await sequence.scrollIntoViewIfNeeded()
  const previous = sequence.getByRole('button', { name: 'Previous' })
  const next = sequence.getByRole('button', { name: 'Next' })
  await expect(previous).toBeDisabled()
  await expect(
    sequence.getByRole('radio', { name: /GET \/app acme.example.com/ }),
  ).toBeChecked()
  await next.click()
  await expect(sequence.getByRole('status')).toHaveText('Backend → Browser', {
    useInnerText: true,
  })
  await sequence.getByRole('radio', { name: /CDN to Browser.*Frontend bundle/ }).click()
  await next.click()
  await expect(
    sequence.getByRole('radio', { name: /API calls to the same origin/ }),
  ).toBeChecked()
  await expect(next).toBeDisabled()
  await previous.click()
  await expect(sequence.getByRole('status')).toHaveText('CDN → Browser', {
    useInnerText: true,
  })
})

test('follow the two redirects independently of the local dev sequence', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(post)
  const preview = page.getByRole('figure', { name: previewFlow })
  const local = page.getByRole('figure', { name: localFlow })
  await preview.scrollIntoViewIfNeeded()
  await preview
    .getByRole('radio', { name: /script tag still points to production/ })
    .check()
  await page.keyboard.press('ArrowDown')
  await expect(
    preview.getByRole('radio', {
      name: /Preview tab to Tab's rule.*42\.example\.app\.js/,
    }),
  ).toBeChecked()
  await local.scrollIntoViewIfNeeded()
  await local.getByRole('button', { name: 'Next' }).click()
  await expect(
    local.getByRole('radio', { name: /pnpm dev to pnpm dev.*free port/ }),
  ).toBeChecked()
  await expect(preview.getByRole('status')).toHaveText('4 / 6', { useInnerText: true })
  for (const diagram of [preview, local]) {
    expect(await diagram.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  }
})

test.describe('reading sequences without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('all exchanges and numbered links are present in document order', async ({
    page,
  }) => {
    await page.goto(post)
    for (const [title, number, count] of [
      [pageFlow, '01', 5],
      [previewFlow, '05', 6],
      [localFlow, '06', 5],
    ] as const) {
      const sequence = page.getByRole('figure', { name: title })
      await expect(
        sequence.getByRole('link', { name: `fig. ${number}` }),
      ).toHaveAttribute('href', `#fig-${number}`)
      await expect(sequence.getByRole('listitem')).toHaveCount(count)
      await expect(sequence.getByRole('listitem').last()).toBeVisible()
    }
    await expect(page.getByRole('figure', { name: previewFlow })).toContainText(
      'The script tag still points to production.',
    )
    await expect(page.getByRole('figure', { name: localFlow })).toContainText(
      'Start the dev server on a free port',
    )
  })
})
