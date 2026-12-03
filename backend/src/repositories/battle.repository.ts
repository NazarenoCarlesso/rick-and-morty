import { and, eq } from 'drizzle-orm'
import type { MatchState } from '@rick-and-morty/shared'
import { db } from '../db/client.js'
import { matchesTable } from '../db/schema.js'
import { DEFAULT_USER_ID, usersRepository } from './users.repository.js'

export const battleRepository = {
    async findById(id: string, userId: string = DEFAULT_USER_ID): Promise<MatchState | undefined> {
        const [row] = await db
            .select()
            .from(matchesTable)
            .where(and(eq(matchesTable.userId, userId), eq(matchesTable.id, id)))
            .limit(1)
        return row?.state
    },

    async save(match: MatchState, userId: string = DEFAULT_USER_ID): Promise<MatchState> {
        if (userId === DEFAULT_USER_ID) {
            await usersRepository.ensureDefaultUser()
        }

        const values = {
            id: match.id,
            userId,
            opponentName: match.opponentName,
            status: match.status,
            endReason: match.endReason,
            winner: match.winner,
            playerHp: match.playerHp,
            opponentHp: match.opponentHp,
            state: match,
            updatedAt: new Date()
        }

        const [saved] = await db
            .insert(matchesTable)
            .values(values)
            .onConflictDoUpdate({
                target: matchesTable.id,
                set: values
            })
            .returning()

        return saved.state
    },

    async reset(): Promise<void> {
        await db.delete(matchesTable)
    }
}
