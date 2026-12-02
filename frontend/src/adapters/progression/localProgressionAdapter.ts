import {
    applyMatchResult,
    createInitialProfile,
    deriveGameCard,
    openPortalPack,
    updateActiveDeck,
    type CharacterDetail,
    type GameCard,
    type MatchEndReason,
    type MatchRewardResult,
    type MatchWinner,
    type OpenPackResult,
    type PlayerProfile,
    type ProgressionAdapter
} from '@rick-and-morty/shared'
import type { StorageLike } from '../favorites/localFavoritesAdapter'

const DEFAULT_STORAGE_KEY = 'rick-and-morty:profile:v2'

export interface LocalProgressionAdapterOptions {
    storage?: StorageLike | null
    storageKey?: string
    resolveCards: (cardIds: number[]) => Promise<GameCard[]>
}

function getDefaultStorage(): StorageLike | null {
    if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage
    }
    return null
}

export function createPublicGameCardResolver(
    getDetail: (id: number | string) => Promise<CharacterDetail>
): (cardIds: number[]) => Promise<GameCard[]> {
    const cache = new Map<number, GameCard>()
    return async (cardIds: number[]) => {
        return Promise.all(
            cardIds.map(async (id) => {
                const cached = cache.get(id)
                if (cached) return cached
                const detail = await getDetail(id)
                const card = deriveGameCard(detail, detail.episodeCount)
                cache.set(id, card)
                return card
            })
        )
    }
}

export function createLocalProgressionAdapter({
    storage = getDefaultStorage(),
    storageKey = DEFAULT_STORAGE_KEY,
    resolveCards
}: LocalProgressionAdapterOptions): ProgressionAdapter {
    let memoryProfile: PlayerProfile | null = null

    function readProfile(): PlayerProfile {
        if (!storage) {
            if (!memoryProfile) memoryProfile = createInitialProfile()
            return memoryProfile
        }
        try {
            const raw = storage.getItem(storageKey)
            if (!raw) {
                const initial = createInitialProfile()
                storage.setItem(storageKey, JSON.stringify(initial))
                return initial
            }
            return JSON.parse(raw) as PlayerProfile
        } catch {
            return createInitialProfile()
        }
    }

    function writeProfile(profile: PlayerProfile): void {
        if (!storage) {
            memoryProfile = profile
            return
        }
        storage.setItem(storageKey, JSON.stringify(profile))
    }

    return {
        async getProfile(): Promise<PlayerProfile> {
            return readProfile()
        },

        async openPack(): Promise<OpenPackResult> {
            const current = readProfile()
            const result = openPortalPack(current)
            writeProfile(result.profile)
            return result
        },

        async saveDeck(cardIds: number[]): Promise<PlayerProfile> {
            const current = readProfile()
            const cards = await resolveCards(cardIds)
            const updated = updateActiveDeck(current, cards)
            writeProfile(updated)
            return updated
        },

        async recordMatchResult(
            winner: MatchWinner,
            endReason?: MatchEndReason
        ): Promise<MatchRewardResult> {
            const current = readProfile()
            const result = applyMatchResult(current, winner, endReason)
            writeProfile(result.profile)
            return result
        }
    }
}
