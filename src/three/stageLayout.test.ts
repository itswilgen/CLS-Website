import { describe, expect, it } from 'vitest'
import { FLOOR, LAYOUT, TRUSS_TOP, trussJoints } from './stageLayout'

describe('truss joints', () => {
  it('puts a corner elbow where each tower meets the top span', () => {
    for (const layout of [LAYOUT.wide, LAYOUT.compact]) {
      const { elbows } = trussJoints(layout.towerX)
      expect(elbows).toEqual([
        [-layout.towerX, TRUSS_TOP],
        [layout.towerX, TRUSS_TOP],
      ])
    }
  })

  it('stands each tower on a floor plate', () => {
    const { plates } = trussJoints(LAYOUT.wide.towerX)
    expect(plates).toEqual([
      [-LAYOUT.wide.towerX, FLOOR],
      [LAYOUT.wide.towerX, FLOOR],
    ])
  })
})
