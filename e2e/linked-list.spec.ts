import { expect, test } from '@playwright/test'

const post = '/blog/2020/the-linked-list'

test('a forward walk stops at null or returns to the head', async ({ page }) => {
  await page.goto(post)
  for (const circular of [false, true]) {
    const list = page.getByRole('figure', {
      name: circular ? 'A circular singly linked list' : 'A singly linked list',
    })
    await list.scrollIntoViewIfNeeded()
    const next = list.getByRole('button', { name: '.next' })
    const status = list.getByRole('status')
    await next.press('Enter')
    await expect(status).toHaveText('A.next → B')
    await next.press('Enter')
    await expect(status).toHaveText('B.next → C')
    await next.press('Enter')
    await expect(status).toHaveText(circular ? 'C.next → A' : 'C.next → null')
    await expect(next).toBeEnabled({ enabled: circular })
    await list.getByRole('button', { name: 'Reset' }).click()
    await expect(status).toHaveText('head → A')
    await expect(next).toBeEnabled()
  }
})

test('the previous pointer at the head distinguishes the two doubly linked lists', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(post)
  for (const circular of [false, true]) {
    const list = page.getByRole('figure', {
      name: circular ? 'A circular doubly linked list' : 'A doubly linked list',
    })
    await list.scrollIntoViewIfNeeded()
    await list.getByRole('button', { name: '.prev' }).click()
    const status = list.getByRole('status')
    await expect(status).toHaveText(circular ? 'A.prev → C' : 'A.prev → null')
    const next = list.getByRole('button', { name: '.next' })
    if (circular) {
      await next.click()
      await expect(status).toHaveText('C.next → A')
    } else {
      await expect(next).toBeDisabled()
    }
    expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  }
})

test.describe('static list diagrams', () => {
  test.use({ javaScriptEnabled: false })
  test('each numbered diagram describes its pointers before hydration', async ({
    page,
  }) => {
    await page.goto(post)
    const paths = [
      'A → B → C → null',
      'null ← A ↔ B ↔ C → null',
      'A → B → C → A',
      'C ← A ↔ B ↔ C → A',
    ]
    for (const [index, path] of paths.entries()) {
      const list = page.getByRole('figure').nth(index)
      await expect(
        list.getByRole('link', { name: `fig. 0${index + 1}` }),
      ).toHaveAttribute('href', `#fig-0${index + 1}`)
      await expect(list.getByRole('img', { name: /Head A points to B/ })).toBeVisible()
      await expect(list).toContainText(path)
    }
  })
})
