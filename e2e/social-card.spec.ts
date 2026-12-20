import { expect, test } from '@playwright/test'

test('a post links its own social card, with alt text', async ({ page, request }) => {
  await page.goto('/blog/2026/behavioral-enforcement-hierarchy')
  const image = page.locator('meta[property="og:image"]')
  await expect(image).toHaveAttribute(
    'content',
    'https://understudy.build/og/behavioral-enforcement-hierarchy.png',
  )
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    'content',
    /Foundations at the base/,
  )

  const response = await request.get('/og/behavioral-enforcement-hierarchy.png')
  expect(response.headers()['content-type']).toBe('image/png')
  // A PNG states its width and height right after its signature and header tag.
  const png = await response.body()
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
})
