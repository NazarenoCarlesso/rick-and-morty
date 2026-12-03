import { eq } from 'drizzle-orm'
import { db } from '../db/client.js'
import { usersTable } from '../db/schema.js'

export const DEFAULT_USER_ID = 'default'
const DEFAULT_USER_EMAIL = 'guest@multiverse.local'
const DEFAULT_USER_NAME = 'Guest Traveler'

export type UserRecord = typeof usersTable.$inferSelect

export interface CreateUserInput {
    id: string
    email: string
    displayName: string
    avatarUrl?: string | null
    passwordHash: string
}

export const usersRepository = {
    async findById(id: string): Promise<UserRecord | undefined> {
        const [row] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.id, id))
            .limit(1)
        return row
    },

    async findByEmail(email: string): Promise<UserRecord | undefined> {
        const normalized = email.trim().toLowerCase()
        const [row] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.email, normalized))
            .limit(1)
        return row
    },

    async create(input: CreateUserInput): Promise<UserRecord> {
        const [inserted] = await db
            .insert(usersTable)
            .values({
                id: input.id,
                email: input.email.trim().toLowerCase(),
                displayName: input.displayName.trim(),
                avatarUrl: input.avatarUrl ?? null,
                passwordHash: input.passwordHash
            })
            .returning()
        return inserted
    },

    async ensureDefaultUser(): Promise<void> {
        await db
            .insert(usersTable)
            .values({
                id: DEFAULT_USER_ID,
                email: DEFAULT_USER_EMAIL,
                displayName: DEFAULT_USER_NAME,
                avatarUrl: null,
                passwordHash: ''
            })
            .onConflictDoNothing({ target: usersTable.id })
    },

    async reset(): Promise<void> {
        await db.delete(usersTable)
    }
}
