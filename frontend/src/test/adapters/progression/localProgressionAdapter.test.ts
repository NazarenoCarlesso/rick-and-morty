import { describe, expect, it } from 'vitest'
import {
    INITIAL_PORTAL_FLUID,
    PORTAL_PACK_SIZE,
    STARTER_DECK_IDS,
    deriveGameCard,
    type GameCard
} from '@rick-and-morty/shared'
import type { StorageLike } from '../../../adapters/favorites/localFavoritesAdapter'
import { createLocalProgressionAdapter } from '../../../adapters/progression/localProgressionAdapter'

function createMockStorage(): StorageLike {
    const store = new Map<string, string>()
    return {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value)
    }
}

async function resolveTestCards(ids: number[]): Promise<GameCard[]> {
    return ids.map((id) =>
        deriveGameCard(
            {
                id,
                name: `Card ${id}`,
                image: `card-${id}.png`,
                gender: 'Male',
                species: 'Human',
                status: 'Alive'
            },
            1
        )
    )
}

describe('localProgressionAdapter', () => {
    it('initializes profile, opens a 5-card pack, saves deck, and records match rewards', async () => {
        const adapter = createLocalProgressionAdapter({
            storage: createMockStorage(),
            storageKey: 'test-profile',
            resolveCards: resolveTestCards
        })

        const initial = await adapter.getProfile()
        expect(initial.portalFluid).toBe(INITIAL_PORTAL_FLUID)
        expect(initial.activeDeckIds).toEqual([...STARTER_DECK_IDS])

        const pack = await adapter.openPack()
        expect(pack.pulledCardIds).toHaveLength(PORTAL_PACK_SIZE)

        const saved = await adapter.saveDeck([...STARTER_DECK_IDS])
        expect(saved.activeDeckIds).toEqual([...STARTER_DECK_IDS])

        const rewardRes = await adapter.recordMatchResult('player')
        expect(rewardRes.reward.totalReward).toBe(30)
        expect(rewardRes.profile.stats.wins).toBe(1)
    })
})
