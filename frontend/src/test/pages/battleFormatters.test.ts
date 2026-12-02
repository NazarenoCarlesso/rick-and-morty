import { describe, expect, it } from 'vitest'
import { formatBreakdown } from '@/pages/Battle/battleFormatters'

describe('formatBreakdown', () => {
    it('formats base power alone when no bonuses apply', () => {
        expect(
            formatBreakdown({
                basePower: 7,
                dimensionBonus: 0,
                synergyBonus: 0,
                traitBonus: 0,
                carryOverBonus: 0,
                totalPower: 7
            })
        ).toBe('Base 7 = 7')
    })

    it('includes every non-zero bonus in order', () => {
        expect(
            formatBreakdown({
                basePower: 6,
                dimensionBonus: 2,
                synergyBonus: 1,
                traitBonus: 3,
                carryOverBonus: 2,
                totalPower: 14
            })
        ).toBe('Base 6 · Dim +2 · Syn +1 · Trait +3 · Carry +2 = 14')
    })
})
