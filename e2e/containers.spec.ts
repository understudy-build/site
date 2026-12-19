import { expect, test } from '@playwright/test'

test('the queue and stack compare the same operations, even those before comparison', async ({
  page,
}) => {
  await page.goto('/blog/2020/the-queue')
  const figure = page.getByRole('figure', { name: 'Queue operations' })
  await figure.scrollIntoViewIfNeeded()
  await figure.getByRole('button', { name: 'enqueue(4)' }).click()
  await figure.getByRole('button', { name: 'dequeue()' }).click()
  await expect(figure.getByRole('status')).toContainText('dequeue() → 1')
  const compare = figure.getByRole('checkbox', { name: 'Compare with stack' })
  await compare.check()
  await expect(figure.getByRole('status')).toHaveText([
    'queue: dequeue() → 1',
    'stack: pop() → 4',
  ])
  await expect(
    figure.getByRole('img', { name: 'queue. Back to front: 4, 3, 2.' }),
  ).toBeVisible()
  await expect(
    figure.getByRole('img', { name: 'stack. Bottom to top: 1, 2, 3.' }),
  ).toBeVisible()
  await figure.getByRole('button', { name: 'Remove' }).click()
  await expect(figure.getByRole('status')).toHaveText([
    'queue: dequeue() → 2',
    'stack: pop() → 3',
  ])
  await figure.getByRole('button', { name: 'Reset' }).click()
  await expect(
    figure.getByRole('img', { name: 'queue. Back to front: 3, 2, 1.' }),
  ).toBeVisible()
  await expect(
    figure.getByRole('img', { name: 'stack. Bottom to top: 1, 2, 3.' }),
  ).toBeVisible()
})

test('the stack supports keyboard input, diagram limits and empty reads on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/blog/2020/the-stack')
  const figure = page.getByRole('figure', { name: 'Stack operations' })
  await figure.scrollIntoViewIfNeeded()
  const push = figure.getByRole('button', { name: /push/ })
  await push.press('Enter')
  await push.press('Space')
  await expect(push).toBeDisabled()
  await expect(figure.getByText('peek() → 5')).toBeVisible()
  await figure.getByRole('checkbox').check()
  const remove = figure.getByRole('button', { name: 'Remove' })
  for (let i = 0; i < 6; i++) await remove.press('Enter')
  await expect(figure.getByRole('status')).toHaveText([
    'stack: pop() → null',
    'queue: dequeue() → null',
  ])
  await expect(figure.getByText('peek() → undefined')).toBeVisible()
  await expect(figure.getByText('peek() → null')).toBeVisible()
  await figure.getByRole('button', { name: 'Insert 6' }).click()
  await expect(figure.getByText('peek() → 6')).toHaveCount(2)
  expect(await figure.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})

test('the initial queue and its numbered link work without JavaScript', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/blog/2020/the-queue')
  const figure = page.getByRole('figure', { name: 'Queue operations' })
  await figure.getByRole('link', { name: 'fig. 01' }).click()
  await expect(page).toHaveURL(/#fig-01$/)
  await expect(
    figure.getByRole('img', { name: 'queue. Back to front: 3, 2, 1.' }),
  ).toBeInViewport()
  await expect(figure.getByRole('button')).toHaveCount(0)
  await page.close()
})

test('the ring wraps, fills, drains and resets without losing its place', async ({
  page,
}) => {
  await page.goto('/blog/2020/the-queue#fig-03')
  const ring = page.getByRole('figure', { name: 'Circular queue' })
  const take = ring.getByRole('button', { name: 'Dequeue' })
  const add = ring.getByRole('button', { name: 'Enqueue' })
  const result = ring.getByRole('status')
  for (let i = 0; i < 3; i++) await take.click()
  await expect(result).toHaveText('Read from 0. Write to 2.')
  for (let i = 0; i < 6; i++) await add.click()
  await expect(add).toBeDisabled()
  await expect(result).toHaveText('Full. Read from 0.')
  for (let i = 0; i < 8; i++) await take.click()
  await expect(take).toBeDisabled()
  await expect(result).toHaveText('Empty. Write to 0.')
  await ring.getByRole('button', { name: 'Reset' }).click()
  await expect(result).toHaveText('Read from 5. Write to 2.')
})

test('insertion order changes where the next item sits in a priority queue', async ({
  page,
}) => {
  await page.goto('/blog/2020/the-queue#fig-02')
  for (const name of ['Unsorted priority queue', 'Sorted priority queue']) {
    const figure = page.getByRole('figure', { name, exact: true })
    await figure.scrollIntoViewIfNeeded()
    const priority = figure.getByRole('slider', { name: /E priority/ })
    await expect(priority).toBeEnabled()
    await priority.press('Home')
    await expect(figure.getByRole('img')).toHaveAccessibleName(
      name.startsWith('Unsorted') ? /D = 6, E = 1\. Next out: B/ : /^E = 1, C = 2/,
    )
    await priority.press('End')
    await expect(figure.getByRole('status')).toHaveText('Next out: E (priority 9)')
    await priority.press('ArrowLeft')
    await expect(figure.getByRole('status')).toHaveText('Next out: E (priority 8)')
  }
})
