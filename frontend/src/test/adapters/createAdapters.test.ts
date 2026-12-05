import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAdapters } from '@/adapters'

describe('createAdapters', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('falls back to static mode when firebase is requested without credentials', () => {
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

        const adapters = createAdapters({
            dataSource: 'firebase',
            firebaseConfigured: false
        })

        expect(adapters.mode).toBe('static')
        expect(adapters.auth.loginWithGoogle).toBeUndefined()
        expect(warnSpy).toHaveBeenCalledTimes(1)
    })

    it('creates firebase adapters when firebase is requested and configured', () => {
        const adapters = createAdapters({
            dataSource: 'firebase',
            firebaseConfigured: true
        })

        expect(adapters.mode).toBe('firebase')
        expect(typeof adapters.auth.loginWithGoogle).toBe('function')
    })
})
