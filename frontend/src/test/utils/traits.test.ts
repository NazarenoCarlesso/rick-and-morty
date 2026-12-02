import { describe, expect, it } from 'vitest'
import { BoltIcon, LocalFireDepartmentIcon, ShieldIcon } from '@/components'
import { getTraitMeta } from '@/utils'

describe('getTraitMeta', () => {
    it('returns metadata and ShieldIcon for steady trait', () => {
        const meta = getTraitMeta('steady')
        expect(meta.shortName).toBe('Steady')
        expect(meta.label).toBe('Steady +1')
        expect(meta.Icon).toBe(ShieldIcon)
    })

    it('returns metadata and LocalFireDepartmentIcon for last_breath trait', () => {
        const meta = getTraitMeta('last_breath')
        expect(meta.shortName).toBe('Last Breath')
        expect(meta.label).toBe('Last Breath')
        expect(meta.Icon).toBe(LocalFireDepartmentIcon)
    })

    it('returns metadata and BoltIcon for chaos trait', () => {
        const meta = getTraitMeta('chaos')
        expect(meta.shortName).toBe('Chaos')
        expect(meta.label).toBe('Chaos +0..3')
        expect(meta.Icon).toBe(BoltIcon)
    })
})
