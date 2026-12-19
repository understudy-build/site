import { expect, test } from '@playwright/test'

const post = '/blog/2026/implicit-state-machines'
const payment = 'Payment machine lifecycle'
const actor = 'Actor step execution order'

test('each payment exit returns to idle and shows its output', async ({ page }) => {
  await page.goto(`${post}#fig-01`)
  const graph = page.getByRole('figure', { name: payment })
  const result = graph.getByRole('status')
  const timer = graph.getByRole('radio', { name: 'redirecting, after 3 s' })
  await expect(timer).toBeChecked()
  for (const [source, path] of [
    ['paying', 'idle → paying → idle'],
    ['confirming', 'idle → paying → confirming → idle'],
  ]) {
    for (const [exit, output] of [
      ['paid', 'Output · paid'],
      ['fail', 'Output · payFailed'],
      ['cancel', 'No output'],
    ]) {
      await graph.getByRole('radio', { name: `${source}, ${exit}` }).check()
      await expect(result).toContainText(path)
      await expect(result).toContainText(output)
    }
  }
  await timer.check()
  await expect(result).toContainText('idle → paying → confirming → redirecting → idle')
  await expect(result).toContainText('Output · redirect')
})

test('commit, persistence, notification and output occur in order', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${post}#fig-02`)
  const phases = page.getByRole('figure', { name: actor })
  const status = phases.getByRole('status')
  const commit = phases.getByRole('radio', { name: '2. Commit' })
  await commit.check()
  await expect(status).toContainText('State redirecting Slot confirming Sent —')
  await commit.press('ArrowRight')
  await expect(status).toContainText('State redirecting Slot redirecting Sent —')
  await phases.getByRole('radio', { name: '5. Listeners' }).check()
  await expect(status).toContainText('Sent —')
  await phases.getByRole('radio', { name: '6. onOutput' }).check()
  await expect(status).toContainText('Sent redirect')
  await phases.getByRole('radio', { name: '7. Start work' }).check()
  await expect(status).toContainText('after (3 s here)')
  for (const name of [actor, payment]) {
    expect(
      await page
        .getByRole('figure', { name })
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true)
  }
})

test('both diagrams retain their numbered links and explanations without JavaScript', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto(post)
  const graph = page.getByRole('figure', { name: payment })
  await expect(graph.getByRole('link', { name: 'fig. 01' })).toHaveAttribute(
    'href',
    '#fig-01',
  )
  await expect(graph.getByRole('img')).toHaveAccessibleName(
    /failure emits payFailed, and cancel emits nothing/,
  )
  const phases = page.getByRole('figure', { name: actor })
  await expect(phases.getByRole('link', { name: 'fig. 02' })).toHaveAttribute(
    'href',
    '#fig-02',
  )
  await expect(phases.getByRole('img')).toHaveAccessibleName(
    /step 6, after notifying listeners/,
  )
  await expect(phases).toContainText('Start work')
  await page.close()
})
