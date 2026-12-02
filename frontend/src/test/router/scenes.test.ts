import { describe, expect, it } from 'vitest'
import { getAmbientScene } from '@/router'

describe('getAmbientScene', () => {
    it('maps known top-level routes to their ambient scene', () => {
        expect(getAmbientScene('/')).toBe('home')
        expect(getAmbientScene('/home')).toBe('home')
        expect(getAmbientScene('/battle')).toBe('battle')
        expect(getAmbientScene('/deck')).toBe('deck')
        expect(getAmbientScene('/packs')).toBe('packs')
        expect(getAmbientScene('/favorites')).toBe('favorites')
        expect(getAmbientScene('/about')).toBe('about')
    })

    it('resolves nested detail routes to the detail scene', () => {
        expect(getAmbientScene('/detail/42')).toBe('detail')
    })

    it('falls back to home for unknown routes', () => {
        expect(getAmbientScene('/unknown-dimension')).toBe('home')
    })
})
