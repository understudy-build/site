// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { RunwayCameraDemo } from './RunwayCameraDemo'
import { RunwayShowCutDemo } from './RunwayShowCutDemo'

afterEach(cleanup)

describe('RunwayCameraDemo', () => {
  it('switches camera modes and reveals the raw YOLO spectator jump on frame 52', async () => {
    render(createElement(RunwayCameraDemo))
    const user = userEvent.setup()

    const smoothedBtn = screen.getByRole('button', { name: 'Smoothed' })
    expect(smoothedBtn).toHaveProperty('ariaPressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Jump to f52' }))
    expect(screen.getByText(/f52\/56/)).toBeTruthy()
    expect(screen.queryByText(/wrong top pick/)).toBeNull()

    await user.click(screen.getByRole('button', { name: /Back-office fix: on/ }))
    expect(screen.getByText(/wrong top pick \(guest\)/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Center crop' }))
    expect(screen.getByText('x=218px')).toBeTruthy()
  })

  it('switches to smoothed mode and updates kernel weights when dragging sigma', async () => {
    render(createElement(RunwayCameraDemo))
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Raw YOLO' }))
    const sigmaSlider = screen.getByRole('slider', { name: 'Gaussian sigma' })
    fireEvent.change(sigmaSlider, { target: { value: '0' } })

    expect(screen.getByRole('button', { name: 'Smoothed' })).toHaveProperty(
      'ariaPressed',
      'true',
    )
    expect(screen.getByText('center 100%')).toBeTruthy()
  })
})

describe('RunwayShowCutDemo', () => {
  it('recomputes auto segments when the CLIP cut threshold changes and jumps to failure frames', async () => {
    render(createElement(RunwayShowCutDemo))
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '0.75 (cuts)' }))
    const lowCutLabel = screen.getByText(/^Auto \(\d+\)$/).textContent

    await user.click(screen.getByRole('button', { name: '0.90 (dedupe)' }))
    const highCutLabel = screen.getByText(/^Auto \(\d+\)$/).textContent
    expect(highCutLabel).not.toEqual(lowCutLabel)

    await user.click(screen.getByRole('button', { name: 'B-roll 0 people (02:25)' }))
    expect(screen.getByText('YOLO: 0 people')).toBeTruthy()
  })
})
