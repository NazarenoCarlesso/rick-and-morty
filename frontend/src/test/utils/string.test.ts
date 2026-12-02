import { describe, expect, it } from 'vitest'
import { capitalize } from '@/utils'

describe('capitalize', () => {
    it('capitalizes the first character of a lowercase string', () => {
        expect(capitalize('legendary')).toBe('Legendary')
    })

    it('keeps already capitalized strings unchanged', () => {
        expect(capitalize('Epic')).toBe('Epic')
    })

    it('handles empty strings safely', () => {
        expect(capitalize('')).toBe('')
    })
})
