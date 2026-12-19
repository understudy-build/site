import { expect, test } from '@playwright/test'

const shipping =
  '/blog/2026/shipping-a-2-0-redesigning-10-years-old-product-one-milestone-at-a-time'
const policy = '/blog/2026/deprecation-policy'
const flags = 'Both flags must be enabled'
const audience = 'Expand the audience as the work becomes ready'
const ratchet = 'How the ratchet decides'

test('each flag can block the milestone independently', async ({ page }) => {
  await page.goto(shipping + '#fig-01')
  const figure = page.getByRole('figure', { name: flags })
  const baseline = figure.getByRole('switch', { name: 'Baseline flag' })
  const milestone = figure.getByRole('switch', { name: 'Milestone flag' })
  const result = figure.getByRole('status')
  await expect(result).toHaveText('Milestone disabled. The milestone flag is off.')
  await milestone.click()
  await expect(result).toHaveText('Milestone enabled. Both flags are on.')
  await baseline.press('Space')
  await expect(result).toHaveText('Milestone disabled. The baseline flag is off.')
  await milestone.click()
  await expect(result).toHaveText('Milestone disabled. Both flags are off.')
})

test('expanding a rollout preserves previous groups', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(shipping + '#fig-02')
  const figure = page.getByRole('figure', { name: audience })
  const result = figure.getByRole('status')
  const first = figure.getByRole('radio', { name: 'Individual engineers' })
  await first.check()
  await expect(result).toHaveText('Access now · Individual engineers')
  await first.press('ArrowDown')
  await expect(result).toHaveText('Access now · Individual engineers + Team QA')
  await figure.getByRole('radio', { name: 'Beta' }).check()
  await expect(result).toHaveText(
    'Access now · Individual engineers + Team QA + Alpha + Beta',
  )
  expect(await figure.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})

test('the ratchet checks each export against the latest committed snapshot', async ({
  page,
}) => {
  await page.goto(policy + '#fig-02')
  const figure = page.getByRole('figure', { name: ratchet })
  const result = figure.getByRole('status')
  await expect(result).toHaveText(
    'CI fails. Usage rose for LegacyButton. Total usages fell from 9 to 8.',
  )
  await figure.getByRole('button', { name: '− 1 file importing LegacyButton' }).click()
  await expect(result).toContainText('CI passes.')
  await figure.getByRole('button', { name: '+ 1 file importing LegacyButton' }).click()
  const commit = figure.getByRole('button', { name: 'Simulate commit' })
  await commit.click()
  await expect(commit).toBeDisabled()
  await expect(result).toContainText('CI passes.')
  await figure.getByRole('button', { name: '+ 1 file importing LegacyMenu' }).click()
  await expect(result).toHaveText('CI fails. Usage rose for LegacyMenu.')
  await figure.getByRole('button', { name: 'Reset' }).click()
  await expect(result).toContainText('Usage rose for LegacyButton.')
})

test('rollout and CI rules stay readable without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto(shipping)
  await expect(
    page.getByRole('figure', { name: flags }).getByRole('img'),
  ).toHaveAccessibleName(/only when both are on/)
  const stages = page.getByRole('figure', { name: audience })
  await expect(stages).toContainText('designers and product managers')
  await expect(stages).toContainText('beta users')
  await page.goto(policy)
  const comparison = page.getByRole('figure', { name: ratchet })
  await expect(comparison).toContainText('CI fails. Usage rose for LegacyButton.')
  await expect(comparison).toContainText('Committing it sets the new baseline for CI.')
  await page.close()
})
