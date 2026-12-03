import { and, asc, eq } from 'drizzle-orm'
import type { Favorite } from '@rick-and-morty/shared'
import { db } from '../db/client.js'
import { favoritesTable } from '../db/schema.js'
import { DEFAULT_USER_ID, usersRepository } from './users.repository.js'

function toFavorite(row: typeof favoritesTable.$inferSelect): Favorite {
    return {
        id: row.id,
        name: row.name,
        image: row.image,
        species: row.species,
        gender: row.gender,
        status: row.status
    }
}

export const favoritesRepository = {
    async findAll(userId: string = DEFAULT_USER_ID): Promise<Favorite[]> {
        const rows = await db
            .select()
            .from(favoritesTable)
            .where(eq(favoritesTable.userId, userId))
            .orderBy(asc(favoritesTable.createdAt))
        return rows.map(toFavorite)
    },

    async findById(id: number, userId: string = DEFAULT_USER_ID): Promise<Favorite | undefined> {
        const [row] = await db
            .select()
            .from(favoritesTable)
            .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.id, id)))
            .limit(1)
        return row ? toFavorite(row) : undefined
    },

    async create(character: Favorite, userId: string = DEFAULT_USER_ID): Promise<Favorite> {
        if (userId === DEFAULT_USER_ID) {
            await usersRepository.ensureDefaultUser()
        }

        const [inserted] = await db
            .insert(favoritesTable)
            .values({
                userId,
                id: character.id,
                name: character.name,
                image: character.image,
                species: character.species,
                gender: character.gender,
                status: character.status
            })
            .returning()
        return toFavorite(inserted)
    },

    async deleteById(id: number, userId: string = DEFAULT_USER_ID): Promise<Favorite | undefined> {
        const [deleted] = await db
            .delete(favoritesTable)
            .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.id, id)))
            .returning()
        return deleted ? toFavorite(deleted) : undefined
    },

    async reset(): Promise<void> {
        await db.delete(favoritesTable)
    }
}
