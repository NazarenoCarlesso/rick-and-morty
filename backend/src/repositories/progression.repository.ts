import { eq } from 'drizzle-orm'
import { createInitialProfile, type PlayerProfile } from '@rick-and-morty/shared'
import { db } from '../db/client.js'
import { profilesTable } from '../db/schema.js'
import { DEFAULT_USER_ID, usersRepository } from './users.repository.js'

const LEGACY_STARTER_KEY = '1,2,3,4,5,47,242,331'

function toProfile(row: typeof profilesTable.$inferSelect): PlayerProfile {
    return {
        portalFluid: row.portalFluid,
        ownedCardIds: [...row.ownedCardIds],
        activeDeckIds: [...row.activeDeckIds],
        stats: {
            wins: row.wins,
            losses: row.losses,
            draws: row.draws,
            currentStreak: row.currentStreak,
            bestStreak: row.bestStreak
        }
    }
}

export const progressionRepository = {
    async get(userId: string = DEFAULT_USER_ID): Promise<PlayerProfile> {
        const [existing] = await db
            .select()
            .from(profilesTable)
            .where(eq(profilesTable.id, userId))
            .limit(1)

        if (existing) {
            const loaded = toProfile(existing)
            if (loaded.activeDeckIds.join(',') === LEGACY_STARTER_KEY) {
                const initial = createInitialProfile()
                return this.save(
                    {
                        ...loaded,
                        ownedCardIds: [
                            ...new Set([...initial.ownedCardIds, ...loaded.ownedCardIds])
                        ],
                        activeDeckIds: [...initial.activeDeckIds]
                    },
                    userId
                )
            }
            return loaded
        }

        const initial = createInitialProfile()
        return this.save(initial, userId)
    },

    async save(
        nextProfile: PlayerProfile,
        userId: string = DEFAULT_USER_ID
    ): Promise<PlayerProfile> {
        if (userId === DEFAULT_USER_ID) {
            await usersRepository.ensureDefaultUser()
        }

        const values = {
            id: userId,
            portalFluid: nextProfile.portalFluid,
            ownedCardIds: [...nextProfile.ownedCardIds],
            activeDeckIds: [...nextProfile.activeDeckIds],
            wins: nextProfile.stats.wins,
            losses: nextProfile.stats.losses,
            draws: nextProfile.stats.draws,
            currentStreak: nextProfile.stats.currentStreak,
            bestStreak: nextProfile.stats.bestStreak,
            updatedAt: new Date()
        }

        const [saved] = await db
            .insert(profilesTable)
            .values(values)
            .onConflictDoUpdate({
                target: profilesTable.id,
                set: values
            })
            .returning()

        return toProfile(saved)
    },

    async reset(): Promise<void> {
        await db.delete(profilesTable)
    }
}
