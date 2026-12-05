import { expect, test } from '@playwright/test'

test('readers reach the about page from the header', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: 'Site' })
    .getByRole('link', { name: 'About', exact: true })
    .click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page).toHaveTitle('About | understudy.build')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About')
  await expect(page.getByRole('heading', { name: 'How I work' })).toBeVisible()
})

test('the header fits a 390px screen with every link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/about')
  await expect(
    page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'X' }),
  ).toHaveAttribute('href', 'https://x.com/n_toulemont')
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(width.scroll).toBe(width.client)
})
