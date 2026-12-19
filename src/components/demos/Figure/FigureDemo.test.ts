// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { PlotterFigure } from './PlotterFigure'
import { samplePlotter } from './plotter'

afterEach(cleanup)

describe('plotter kinematics', () => {
  it('lowers the pen, closes the loop at the starting point, and lifts cleanly', () => {
    const start = samplePlotter(0)
    const mid = samplePlotter(0.5)
    const end = samplePlotter(1)

    expect(start.penDown).toBe(false)
    expect(start.traceFraction).toBe(0)
    expect(mid.penDown).toBe(true)
    expect(mid.traceFraction).toBeGreaterThan(0.4)
    expect(end.penDown).toBe(false)
    expect(end.traceFraction).toBe(1)
    expect(end.x).toBeCloseTo(start.x, 5)
    expect(end.y).toBeCloseTo(start.y, 5)
  })
})

describe('PlotterFigure', () => {
  it('switches shading hands, toggles hidden lines, and scrubs plot progress', async () => {
    render(createElement(PlotterFigure))
    const user = userEvent.setup()

    const dotButton = screen.getByRole('button', { name: 'Dot' })
    await user.click(dotButton)
    expect(dotButton).toHaveProperty('ariaPressed', 'true')

    const hiddenButton = screen.getByRole('button', { name: 'Hidden lines' })
    await user.click(hiddenButton)
    expect(hiddenButton).toHaveProperty('ariaPressed', 'true')

    const svg = screen.getByRole('img', {
      name: /with dot shading and dashed hidden lines/i,
    })
    expect(svg).toBeTruthy()

    const slider = screen.getByRole('slider', { name: 'Plot progress' })
    fireEvent.change(slider, { target: { value: '0' } })
    expect(screen.getByText('up')).toBeTruthy()
    expect(screen.getByText('0%')).toBeTruthy()
  })
})
