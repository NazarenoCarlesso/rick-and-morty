import { describe, expect, it } from 'vitest'
import { createLocalFavoritesAdapter, type StorageLike } from '../../../adapters/favorites/localFavoritesAdapter'
import { runFavoritesAdapterContract } from './favoritesAdapter.contract'

function createMockStorage(): StorageLike {
    const store = new Map<string, string>()
    return {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value)
    }
}

runFavoritesAdapterContract('localFavoritesAdapter', () =>
    createLocalFavoritesAdapter({ storage: createMockStorage(), storageKey: 'test-favorites' })
)

describe('localFavoritesAdapter (storage specifics)', () => {
    it('prevents duplicate entries when adding the same character twice', async () => {
        const adapter = createLocalFavoritesAdapter({
            storage: createMockStorage(),
            storageKey: 'test-favorites-dedupe'
        })
        const rick = { id: 1, name: 'Rick Sanchez', image: 'rick.png', species: 'Human', gender: 'Male', status: 'Alive' }

        await adapter.add(rick)
        await adapter.add(rick)

        expect(await adapter.getAll()).toHaveLength(1)
    })
})
