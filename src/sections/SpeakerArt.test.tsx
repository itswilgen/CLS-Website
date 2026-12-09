import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { Waveform } from './SpeakerArt'

describe('Waveform', () => {
  it('draws 3 solid lines (no dash trick that can cut them) from the left edge to the right edge', () => {
    const { container } = render(<Waveform />)
    const lines = container.querySelectorAll('polyline')
    expect(lines).toHaveLength(3)
    for (const line of lines) {
      expect(line).not.toHaveAttribute('stroke-dasharray')
      const pts = line.getAttribute('points')!.split(' ')
      expect(pts[0].split(',')[0]).toBe('0.0')
      expect(pts[pts.length - 1].split(',')[0]).toBe('800.0')
    }
  })
})
