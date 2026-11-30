import { integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import type { MatchState } from '@rick-and-morty/shared'

export const favoritesTable = pgTable('favorites', {
    id: integer('id').primaryKey(),
    name: text('name').notNull(),
    image: text('image').notNull(),
    species: text('species').notNull(),
    gender: text('gender').notNull(),
    status: text('status').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const profilesTable = pgTable('profiles', {
    id: text('id').primaryKey(),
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
