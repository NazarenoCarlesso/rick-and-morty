import { integer, jsonb, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'
import type { MatchState } from '@rick-and-morty/shared'

export const usersTable = pgTable('users', {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),
    displayName: text('display_name').notNull(),
    avatarUrl: text('avatar_url'),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
})

export const favoritesTable = pgTable(
    'favorites',
    {
        userId: text('user_id')
            .notNull()
            .references(() => usersTable.id, { onDelete: 'cascade' }),
        id: integer('id').notNull(),
        name: text('name').notNull(),
        image: text('image').notNull(),
        species: text('species').notNull(),
        gender: text('gender').notNull(),
        status: text('status').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
    },
    (table) => [primaryKey({ columns: [table.userId, table.id] })]
)

export const profilesTable = pgTable('profiles', {
    id: text('id')
        .primaryKey()
        .references(() => usersTable.id, { onDelete: 'cascade' }),
    portalFluid: integer('portal_fluid').notNull(),
    ownedCardIds: jsonb('owned_card_ids').$type<number[]>().notNull(),
    activeDeckIds: jsonb('active_deck_ids').$type<number[]>().notNull(),
    wins: integer('wins').notNull().default(0),
    losses: integer('losses').notNull().default(0),
    draws: integer('draws').notNull().default(0),
    currentStreak: integer('current_streak').notNull().default(0),
    bestStreak: integer('best_streak').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
})

export const matchesTable = pgTable('matches', {
    id: text('id').primaryKey(),
    userId: text('user_id')
        .notNull()
        .references(() => usersTable.id, { onDelete: 'cascade' }),
    opponentName: text('opponent_name').notNull(),
    status: text('status').notNull(),
    endReason: text('end_reason'),
    winner: text('winner'),
    playerHp: integer('player_hp').notNull(),
    opponentHp: integer('opponent_hp').notNull(),
    state: jsonb('state').$type<MatchState>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
})
