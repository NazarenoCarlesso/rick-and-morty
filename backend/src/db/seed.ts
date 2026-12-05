import { createInitialProfile } from '@rick-and-morty/shared'
import { db, pool } from './client.js'
import { profilesTable, usersTable } from './schema.js'
import { hashPassword } from '../utils/authCrypto.js'

interface SeedPlayer {
    id: string
    email: string
    displayName: string
    avatarUrl: string
    wins: number
    losses: number
    draws: number
    currentStreak: number
    bestStreak: number
    portalFluid: number
}

const SEED_PLAYERS: readonly SeedPlayer[] = [
    {
        id: 'seed-evil-morty',
        email: 'evil.morty@citadel.io',
        displayName: 'Evil Morty',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/118.jpeg',
        wins: 18,
        losses: 3,
        draws: 1,
        currentStreak: 4,
        bestStreak: 7,
        portalFluid: 940
    },
    {
        id: 'seed-rick-c137',
        email: 'rick.c137@citadel.io',
        displayName: 'Rick C-137',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        wins: 14,
        losses: 5,
        draws: 0,
        currentStreak: 2,
        bestStreak: 5,
        portalFluid: 720
    },
    {
        id: 'seed-birdperson',
        email: 'birdperson@citadel.io',
        displayName: 'Birdperson',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/47.jpeg',
        wins: 11,
        losses: 4,
        draws: 2,
        currentStreak: 1,
        bestStreak: 4,
        portalFluid: 580
    },
    {
        id: 'seed-squanchy',
        email: 'squanchy@citadel.io',
        displayName: 'Squanchy',
        avatarUrl: 'https://rickandmortyapi.com/api/character/avatar/331.jpeg',
        wins: 7,
        losses: 6,
        draws: 1,
        currentStreak: 0,
        bestStreak: 3,
        portalFluid: 360
    }
]

async function seed(): Promise<void> {
    const baseProfile = createInitialProfile()
    const demoPasswordHash = await hashPassword('portal-demo-123')

    for (const player of SEED_PLAYERS) {
        await db
            .insert(usersTable)
            .values({
                id: player.id,
                email: player.email,
                displayName: player.displayName,
                avatarUrl: player.avatarUrl,
                passwordHash: demoPasswordHash
            })
            .onConflictDoNothing({ target: usersTable.id })

        await db
            .insert(profilesTable)
            .values({
                id: player.id,
                portalFluid: player.portalFluid,
                ownedCardIds: [...baseProfile.ownedCardIds],
                activeDeckIds: [...baseProfile.activeDeckIds],
                wins: player.wins,
                losses: player.losses,
                draws: player.draws,
                currentStreak: player.currentStreak,
                bestStreak: player.bestStreak,
                updatedAt: new Date()
            })
            .onConflictDoNothing({ target: profilesTable.id })
    }

    console.log(`Seeded ${SEED_PLAYERS.length} leaderboard players.`)
}

seed()
    .catch((error) => {
        console.error('Database seed failed:', error)
        process.exitCode = 1
    })
    .finally(async () => {
        await pool.end()
    })
