import { createInitialProfile, type PlayerProfile } from '@rick-and-morty/shared'

let profile: PlayerProfile = createInitialProfile()

export const progressionRepository = {
    get(): PlayerProfile {
        return {
            ...profile,
            ownedCardIds: [...profile.ownedCardIds],
            activeDeckIds: [...profile.activeDeckIds],
            stats: { ...profile.stats }
        }
    },

    save(nextProfile: PlayerProfile): PlayerProfile {
        profile = {
            ...nextProfile,
            ownedCardIds: [...nextProfile.ownedCardIds],
            activeDeckIds: [...nextProfile.activeDeckIds],
            stats: { ...nextProfile.stats }
        }
        return this.get()
    },

    reset(): void {
        profile = createInitialProfile()
    }
}
