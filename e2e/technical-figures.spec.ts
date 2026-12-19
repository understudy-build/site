import { expect, test } from '@playwright/test'

test('one button illustrates what each enforcement layer catches', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.goto('/blog/2026/behavioral-enforcement-hierarchy#fig-01')
  const hierarchy = page.getByRole('figure', {
    name: 'The behavioral enforcement hierarchy',
  })
  await hierarchy.scrollIntoViewIfNeeded()
  const example = hierarchy.getByRole('status')
  const checks = hierarchy.getByRole('radio', { name: 'Deterministic checks' })
  await expect(checks).toBeChecked()
  await expect(
    hierarchy.getByText(/“Save changes” button must appear in the user’s language/),
  ).toBeVisible()
  await expect(example).toContainText('lint rule blocks the merge')
  await checks.press('ArrowLeft')
  await expect(example).toContainText('fails to compile')
  await hierarchy.getByRole('radio', { name: 'Context' }).check()
  await expect(example).toContainText('duplicate key')
  await hierarchy.getByRole('radio', { name: 'Agentic verification' }).check()
  await expect(example).toContainText('Änderungen speichern')
  const gap = hierarchy.getByRole('slider', { name: 'Separation' })
  await gap.press('Home')
  await expect(gap).toHaveValue('0')
  await hierarchy.getByRole('radio', { name: 'Human review' }).check()
  await expect(example).toContainText('Publish changes')
  await gap.press('End')
  await expect(gap).toHaveValue('100')
  await expect(hierarchy.getByRole('radio', { name: 'Human review' })).toBeChecked()
  expect(await hierarchy.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})

test('triage shows when to ratchet a CI check and when to block every violation', async ({
  page,
}) => {
  await page.goto('/blog/2026/behavioral-enforcement-hierarchy#fig-02')
  const tree = page.getByRole('figure', { name: 'Triage order for a new rule' })
  await expect(tree.getByRole('link', { name: 'fig. 02' })).toHaveAttribute(
    'href',
    '#fig-02',
  )
  await expect(tree.getByText('Does existing code already break the rule?')).toBeVisible()
  await expect(
    tree.getByText('Use a ratchet. Fail CI only for new violations.'),
  ).toBeVisible()
  await expect(tree.getByText('Block every violation in CI.')).toBeVisible()
})

test.describe('reading diagrams without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } })
  test('the pyramid and triage branches fit a phone without JavaScript', async ({
    page,
  }) => {
    await page.goto('/blog/2026/behavioral-enforcement-hierarchy#fig-01')
    const hierarchy = page.getByRole('figure', {
      name: 'The behavioral enforcement hierarchy',
    })
    await expect(hierarchy.getByRole('img')).toHaveAccessibleName(
      /Foundations form the broad base/,
    )
    await expect(hierarchy).toContainText('Judge the meaning')
    const tree = page.getByRole('figure', { name: 'Triage order for a new rule' })
    await expect(tree.getByRole('img')).toHaveAccessibleName(
      /ratchet.*runtime check.*human review/,
    )
    await expect(tree.getByText('Add the check to the verification skill.')).toBeVisible()
    expect(await tree.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  })
  test('the two pipelines explain where the overlays enter', async ({ page }) => {
    await page.goto('/blog/2026/filming-software-with-a-320-fps-gpu-studio#fig-03')
    const native = page.getByRole('figure', { name: /Two scene engines/ })
    const hybrid = page.getByRole('figure', { name: /Hybrid architecture/ })
    await expect(native.getByRole('img')).toHaveAccessibleName(
      /titles bypass the blur and finish/,
    )
    await expect(hybrid.getByRole('img')).toHaveAccessibleName(
      /transparent HTML overlays in sRGB/,
    )
    await expect(hybrid.getByRole('link')).toHaveAttribute('href', '#fig-05')
  })
  test('full-size graphs scroll by keyboard within the article', async ({ page }) => {
    await page.goto('/blog/2026/deprecation-policy#fig-01')
    const full = page.getByRole('checkbox', { name: 'Full size' })
    const diagram = page.getByRole('region', { name: 'Diagram' })
    const overflow = () => diagram.evaluate((el) => el.scrollWidth - el.clientWidth)
    await expect(
      diagram.getByRole('document', { name: 'How the scanner counts usages' }),
    ).toBeVisible()
    expect(await overflow()).toBe(0)
    await full.press('Space')
    await expect(full).toBeChecked()
    expect(await overflow()).toBeGreaterThan(300)
    await diagram.press('ArrowRight')
    await expect.poll(() => diagram.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await full.press('Space')
    await expect(full).not.toBeChecked()
    expect(await overflow()).toBe(0)
  })
})
