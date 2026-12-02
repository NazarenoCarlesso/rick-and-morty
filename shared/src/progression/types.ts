import type { MatchEndReason, MatchWinner } from '../battle/types.js'

export interface PlayerStats {
    wins: number
    losses: number
    draws: number
    currentStreak: number
    bestStreak: number
}

export interface PlayerProfile {
    portalFluid: number
    ownedCardIds: number[]
    activeDeckIds: number[]
    stats: PlayerStats
}

export interface MatchRewardBreakdown {
    baseReward: number
    streakBonus: number
    totalReward: number
}

export interface MatchRewardResult {
    profile: PlayerProfile
    reward: MatchRewardBreakdown
}

export interface OpenPackResult {
    profile: PlayerProfile
    pulledCardIds: number[]
    newCardIds: number[]
    duplicateCardIds: number[]
    duplicateRefund: number
}

export interface ProgressionAdapter {
    getProfile(): Promise<PlayerProfile>
    openPack(): Promise<OpenPackResult>
    saveDeck(cardIds: number[]): Promise<PlayerProfile>
    recordMatchResult(winner: MatchWinner, endReason?: MatchEndReason): Promise<MatchRewardResult>
}
