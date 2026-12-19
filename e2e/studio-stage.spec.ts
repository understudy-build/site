import { expect, test } from '@playwright/test'

const post = '/blog/2026/filming-software-with-a-320-fps-gpu-studio#camera-stage'
const name = 'The virtual film stage'

test('orbiting changes the observation angle while dragging the camera or focus changes the shot', async ({
  page,
}) => {
  await page.goto(post)
  const stage = page.getByRole('figure', { name })
  const camera = stage.getByRole('button', { name: /Move film camera/ })
  const focus = stage.getByRole('button', { name: /Move focus/ })
  await expect(camera).toBeVisible()
  const drawing = stage.getByRole('img')
  await expect(drawing).toHaveAccessibleName(/one-second intervals/)
  const before = await camera.boundingBox()
  await drawing.dragTo(drawing, {
    sourcePosition: { x: 50, y: 180 },
    targetPosition: { x: 200, y: 180 },
  })
  expect((await camera.boundingBox())?.x).not.toBe(before?.x)
  await expect(stage).toContainText('Azimuth -23.0°')
  await stage.getByRole('button', { name: 'Reset' }).click()
  await camera.dragTo(drawing, { targetPosition: { x: 345, y: 190 } })
  await expect(stage).toContainText('Manual')
  await expect(drawing).not.toHaveAccessibleName(/one-second intervals/)
  await expect(stage).not.toContainText('Azimuth -23.0°')
  await focus.dragTo(drawing, { targetPosition: { x: 470, y: 330 } })
  await expect(stage).not.toContainText('Focus -1.4, -0.5')
  await stage.getByRole('button', { name: 'Reset' }).click()
  await expect(stage).toContainText('Focus -1.4, -0.5')
})

test('playback, film view and the timeline follow the same spring move', async ({
  page,
}) => {
  await page.goto(post)
  const stage = page.getByRole('figure', { name })
  const play = stage.getByRole('button', { name: 'Play shot' })
  const track = stage.getByRole('slider', { name: 'Shot timeline' })
  await stage.getByRole('button', { name: 'Spring' }).click()
  await expect(stage).toContainText('Distance 15.20')
  await play.click()
  await expect(track).not.toHaveValue('0')
  await stage.getByRole('button', { name: 'Pause shot' }).click()
  await stage.getByRole('button', { name: 'See through the film camera' }).click()
  await track.press('Home')
  await track.press('ArrowRight')
  await expect(track).toHaveAttribute('aria-valuetext', 'Frame 2 of 120, 0.03 seconds')
  await track.press('End')
  await expect(stage).toContainText('Azimuth 4.9°')
  await stage.getByRole('button', { name: 'Replay shot' }).click()
  await expect(track).not.toHaveValue('119')
  await stage.getByRole('button', { name: 'Return to stage' }).click()
  await expect(stage.getByRole('button', { name: 'Replay shot' })).toBeVisible({
    timeout: 8000,
  })
  await expect(track).toHaveValue('119')
})
test.describe('phone stage', () => {
  test.use({ viewport: { width: 320, height: 820 }, reducedMotion: 'reduce' })
  test('the camera, focus and timeline can be adjusted without playback', async ({
    page,
  }) => {
    await page.goto(post)
    const stage = page.getByRole('figure', { name })
    await stage.getByRole('button', { name: /Orbit the stage/ }).press('ArrowLeft')
    await stage.getByRole('button', { name: /Move film camera/ }).press('ArrowRight')
    await expect(stage).toContainText('Azimuth -18.0°')
    await stage.getByRole('button', { name: /Move focus/ }).press('ArrowDown')
    await expect(stage).toContainText('Focus -1.4, -0.1')
    const timeline = stage.getByRole('slider')
    await timeline.press('End')
    await expect(timeline).toHaveValue('239')
    await expect(stage).toContainText('Azimuth 28.0°')
    expect(await stage.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  })
})
test.describe('static stage', () => {
  test.use({ javaScriptEnabled: false })
  test('readers can see the camera rays and the film boundary without scripts', async ({
    page,
  }) => {
    await page.goto(post)
    const stage = page.getByRole('figure', { name })
    await expect(stage.getByRole('img', { name: /four rays/ })).toBeVisible()
    await expect(stage).toContainText('The purple outline shows what lands in the frame.')
  })
})
