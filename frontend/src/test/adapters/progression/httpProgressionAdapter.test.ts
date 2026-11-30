import { describe, expect, it, vi } from 'vitest'
import { createInitialProfile } from '@rick-and-morty/shared'
import type { HttpClient } from '../../../adapters/httpClient'
import { createHttpProgressionAdapter } from '../../../adapters/progression/httpProgressionAdapter'

describe('httpProgressionAdapter', () => {
    it('calls the expected progression REST endpoints', async () => {
        const profile = createInitialProfile()
        const httpClient: HttpClient = {
            get: vi.fn(async () => profile) as unknown as HttpClient['get'],
            post: vi.fn(async () => ({
                profile,
                pulledCardIds: [1, 2, 3, 4, 5],
                newCardIds: [],
                duplicateCardIds: [1, 2, 3, 4, 5],
                duplicateRefund: 40
            })) as unknown as HttpClient['post'],
            put: vi.fn(async () => profile) as unknown as HttpClient['put'],
            delete: vi.fn() as unknown as HttpClient['delete']
        }

        const adapter = createHttpProgressionAdapter(httpClient)

        await adapter.getProfile()
        await adapter.openPack()
        await adapter.saveDeck([...profile.activeDeckIds])

        expect(httpClient.get).toHaveBeenCalledWith('/api/progression/profile')
        expect(httpClient.post).toHaveBeenCalledWith('/api/progression/packs/open')
        expect(httpClient.put).toHaveBeenCalledWith('/api/progression/deck', {
            cardIds: [...profile.activeDeckIds]
        })
    })
})
