import { expect, test } from '@playwright/test'

test('readers reach the studies from any page and each links out', async ({ page }) => {
  await page.goto('/blog/2022/the-tree')
  await page
    .getByRole('navigation', { name: 'Site' })
    .getByRole('link', { name: 'Studies', exact: true })
    .click()
  await expect(page).toHaveURL(/\/#studies$/)
  const studies = page.getByRole('region', { name: 'Studies' })
  await expect(studies).toBeInViewport()
  await expect(
    studies.getByRole('link', { name: 'mini-fsm', exact: true }),
  ).toHaveAttribute('href', 'https://github.com/understudy-build/mini-fsm')
})
