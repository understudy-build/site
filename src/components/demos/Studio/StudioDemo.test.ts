// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioLensDemo } from './StudioLensDemo'
import { StudioPassesDemo } from './StudioPassesDemo'
import { StudioPipelineDemo } from './StudioPipelineDemo'
import {
  computePipelineTick,
  computeSignedCoc,
  generateVogelSpiral,
  selectVogelTapCount,
} from './optics'

afterEach(cleanup)

describe('studio optics helpers', () => {
  it('assigns negative signed CoC in front of focus and positive behind focus', () => {
    const near = computeSignedCoc(0.85, { focusNorm: 0.5, fNumber: 1.8 })
    const sharp = computeSignedCoc(0.5, { focusNorm: 0.5, fNumber: 1.8 })
    const far = computeSignedCoc(0.15, { focusNorm: 0.5, fNumber: 1.8 })

    expect(near).toBeLessThan(0)
    expect(sharp).toBe(0)
    expect(far).toBeGreaterThan(0)
  })

  it('matches DOF_HALF_WGSL adaptive Vogel tap counts and skips sharp pixels', () => {
    expect(selectVogelTapCount(0.5)).toBe(0)
    expect(selectVogelTapCount(2.0)).toBe(12)
    expect(selectVogelTapCount(8.0)).toBe(20)
    expect(selectVogelTapCount(16.0)).toBe(28)

    expect(generateVogelSpiral(0.5)).toHaveLength(0)
    expect(generateVogelSpiral(8.0)).toHaveLength(20)
  })

  it('keeps four frames in flight across the 4-slot ring buffer once warmed up', () => {
    const snap = computePipelineTick(5)
    expect(snap.naiveCompleted).toBe(1)
    expect(snap.studioCompleted).toBe(3)
    expect(snap.studioLanes).toEqual({
      cpuPrep: 5,
      gpuPass: 4,
      mapPipe: 3,
      encode: 2,
    })
    expect(snap.slots.every((slot) => slot.frame !== null)).toBe(true)
  })
})

describe('StudioLensDemo', () => {
  it('includes the exact 0.7 px boundary in the sharp band and skips its taps', () => {
    render(createElement(StudioLensDemo))
    const set = (name: string, value: string) =>
      fireEvent.change(screen.getByRole('slider', { name }), { target: { value } })
    set('Aperture f-number', '2.2')
    set('Focus plane position', '15')
    set('Probed pixel row', '20')
    expect(screen.getByText('Sharp 10–20%')).toBeTruthy()
    expect(screen.getByText('0 taps (skipped)')).toBeTruthy()
    set('Probed pixel row', '21')
    expect(screen.getByText('12 taps (half-res)')).toBeTruthy()
  })

  it('switches buffer views and skips DoF taps when probing the focal plane', async () => {
    render(createElement(StudioLensDemo))
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Signed CoC (.a)' }))
    expect(screen.getByRole('button', { name: 'Signed CoC (.a)' })).toHaveProperty(
      'ariaPressed',
      'true',
    )
    expect(screen.getByText(/Alpha channel/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Vogel spiral' }))
    expect(screen.getByText(/Half-res Vogel spiral taps/)).toBeTruthy()

    const probeSlider = screen.getByRole('slider', { name: 'Probed pixel row' })
    fireEvent.change(probeSlider, { target: { value: '50' } })
    expect(screen.getByText('0 taps (skipped)')).toBeTruthy()
    expect(screen.getByText('in focus (DoF skipped)')).toBeTruthy()
  })
})

describe('StudioPipelineDemo', () => {
  it('steps forward and resets the synchronous vs ring-buffer pipeline', async () => {
    render(createElement(StudioPipelineDemo))
    const user = userEvent.setup()

    expect(screen.getByText('2 frames done')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Step tick' }))
    expect(screen.getByText('3 frames done')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getAllByText('0 frames done')).toHaveLength(2)
  })
})

describe('StudioPassesDemo', () => {
  it('steps through all four GPU passes and updates the shader visual and summary', async () => {
    render(createElement(StudioPassesDemo))
    const user = userEvent.setup()

    expect(screen.getByText('SCENE_WGSL')).toBeTruthy()
    expect(screen.getByText('−1 full-screen texture')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('DOWNSAMPLE_MIPS_WGSL')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('DOF_HALF_WGSL')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('FINISH_PACK_WGSL')).toBeTruthy()
    expect(screen.getByText('2.67× less readback, 0 CPU convert')).toBeTruthy()
  })
})
