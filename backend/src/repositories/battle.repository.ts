import { eq } from 'drizzle-orm'
import type { MatchState } from '@rick-and-morty/shared'
import { db } from '../db/client.js'
import { matchesTable } from '../db/schema.js'

export const battleRepository = {
    async findById(id: string): Promise<MatchState | undefined> {
        const [row] = await db
            .select()
            .from(matchesTable)
            .where(eq(matchesTable.id, id))
            .limit(1)
        return row?.state
    },

    async save(match: MatchState): Promise<MatchState> {
        const values = {
            id: match.id,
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
