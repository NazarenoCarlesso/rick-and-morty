import { DomainError } from '../errors.js'
import type { MatchEndReason, MatchWinner, RandomFn } from '../battle/types.js'
import type { GameCard } from '../cards/types.js'
import { MAX_CHARACTER_ID } from '../characters/constants.js'
import { validateDeck, validateDeckOwnership } from '../decks/deck.js'
import { FEATURED_CARD_IDS, STARTER_DECK_IDS } from '../decks/presets.js'
import {
    DUPLICATE_CARD_REFUND,
    INITIAL_PORTAL_FLUID,
    MATCH_REWARD_DRAW,
    MATCH_REWARD_LOSS,
    MATCH_REWARD_WIN,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    STREAK_BONUS_REWARD,
    STREAK_BONUS_THRESHOLD
} from './constants.js'
import type {
    MatchRewardBreakdown,
    MatchRewardResult,
    OpenPackResult,
    PlayerProfile
} from './types.js'

export function createInitialProfile(): PlayerProfile {
    return {
        portalFluid: INITIAL_PORTAL_FLUID,
        ownedCardIds: [...STARTER_DECK_IDS],
        activeDeckIds: [...STARTER_DECK_IDS],
        stats: {
            wins: 0,
            losses: 0,
            draws: 0,
            currentStreak: 0,
            bestStreak: 0
        }
    }
}

export function calculateMatchReward(
    winner: MatchWinner,
    nextStreak: number,
    endReason?: MatchEndReason
): MatchRewardBreakdown {
    if (endReason === 'surrender') {
        return {
            baseReward: 0,
            streakBonus: 0,
            totalReward: 0
        }
    }

    if (winner === 'player') {
        const streakBonus = nextStreak >= STREAK_BONUS_THRESHOLD ? STREAK_BONUS_REWARD : 0
        return {
            baseReward: MATCH_REWARD_WIN,
            streakBonus,
            totalReward: MATCH_REWARD_WIN + streakBonus
        }
    }

    if (winner === 'draw') {
        return {
            baseReward: MATCH_REWARD_DRAW,
            streakBonus: 0,
            totalReward: MATCH_REWARD_DRAW
        }
    }

    return {
        baseReward: MATCH_REWARD_LOSS,
        streakBonus: 0,
        totalReward: MATCH_REWARD_LOSS
    }
}

export function applyMatchResult(
    profile: PlayerProfile,
    winner: MatchWinner,
    endReason?: MatchEndReason
): MatchRewardResult {
    const nextStreak = winner === 'player' ? profile.stats.currentStreak + 1 : 0
    const reward = calculateMatchReward(winner, nextStreak, endReason)

    const nextProfile: PlayerProfile = {
        ...profile,
        portalFluid: profile.portalFluid + reward.totalReward,
        stats: {
            wins: profile.stats.wins + (winner === 'player' ? 1 : 0),
            losses: profile.stats.losses + (winner === 'opponent' ? 1 : 0),
            draws: profile.stats.draws + (winner === 'draw' ? 1 : 0),
            currentStreak: nextStreak,
            bestStreak: Math.max(profile.stats.bestStreak, nextStreak)
        }
    }

    return { profile: nextProfile, reward }
}

export function openPortalPack(
    profile: PlayerProfile,
    rng: RandomFn = Math.random
): OpenPackResult {
    if (profile.portalFluid < PORTAL_PACK_COST) {
        throw new DomainError(
            'INSUFFICIENT_PORTAL_FLUID',
            `Not enough Portal Fluid to open a pack (have ${profile.portalFluid}, need ${PORTAL_PACK_COST})`
        )
    }

    const pulledSet = new Set<number>()

    // 1 guaranteed featured character slot
    const featuredIndex = Math.floor(rng() * FEATURED_CARD_IDS.length)
    pulledSet.add(FEATURED_CARD_IDS[featuredIndex])

    // Remaining slots from the full multiverse (1..MAX_CHARACTER_ID)
    let guard = 0
    while (pulledSet.size < PORTAL_PACK_SIZE && guard < 200) {
        guard++
        const randomId = Math.floor(rng() * MAX_CHARACTER_ID) + 1
        pulledSet.add(randomId)
    }

    // Fallback deterministic fill if a stubbed rng returns constant values
    for (let id = 1; pulledSet.size < PORTAL_PACK_SIZE && id <= MAX_CHARACTER_ID; id++) {
        pulledSet.add(id)
    }

    const pulledCardIds = [...pulledSet]
    const ownedSet = new Set(profile.ownedCardIds)
    const newCardIds: number[] = []
    const duplicateCardIds: number[] = []

    for (const id of pulledCardIds) {
        if (ownedSet.has(id)) {
            duplicateCardIds.push(id)
        } else {
            newCardIds.push(id)
            ownedSet.add(id)
        }
    }

    const duplicateRefund = duplicateCardIds.length * DUPLICATE_CARD_REFUND
    const nextProfile: PlayerProfile = {
        ...profile,
        portalFluid: profile.portalFluid - PORTAL_PACK_COST + duplicateRefund,
        ownedCardIds: [...ownedSet]
    }

    return {
        profile: nextProfile,
        pulledCardIds,
        newCardIds,
        duplicateCardIds,
        duplicateRefund
    }
}

export function updateActiveDeck(
    profile: PlayerProfile,
    cards: readonly GameCard[]
): PlayerProfile {
    const deckValidation = validateDeck(cards)
    if (!deckValidation.valid) {
        throw new DomainError('INVALID_DECK', `Invalid deck: ${deckValidation.errors.join('; ')}`)
    }

    const cardIds = cards.map((card) => card.id)
    const ownership = validateDeckOwnership(cardIds, profile.ownedCardIds)
    if (!ownership.valid) {
        throw new DomainError(
            'DECK_OWNERSHIP_ERROR',
            `Player does not own cards: ${ownership.missingCardIds.join(', ')}`
        )
    }

    return {
        ...profile,
        activeDeckIds: cardIds
    }
}
