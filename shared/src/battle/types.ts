import type { GameCard } from '../cards/types.js'
import type { Synergy } from '../decks/types.js'

export type MatchWinner = 'player' | 'opponent' | 'draw'
export type MatchStatus = 'in_progress' | 'finished'
export type MatchEndReason = 'ko' | 'deck_exhausted' | 'surrender' | null
export type DimensionEffectId =
    | 'boost_humans'
    | 'boost_aliens'
    | 'boost_high_rarity'
    | 'boost_common'
    | 'boost_chaos'
    | 'invert_power'

export type RandomFn = () => number

export interface Dimension {
    id: DimensionEffectId
    name: string
    description: string
}

export interface PowerBreakdown {
    basePower: number
    dimensionBonus: number
    synergyBonus: number
    traitBonus: number
    carryOverBonus: number
    totalPower: number
}

export interface TurnResult {
    turn: number
    dimension: Dimension
    playerCard: GameCard
    opponentCard: GameCard
    playerBreakdown: PowerBreakdown
    opponentBreakdown: PowerBreakdown
    winner: MatchWinner
    damage: number
    playerHpAfter: number
    opponentHpAfter: number
}

export interface MatchState {
    id: string
    opponentName: string
    status: MatchStatus
    endReason: MatchEndReason
    currentTurn: number
    dimensions: Dimension[]
    playerHp: number
    opponentHp: number
    playerDeck: GameCard[]
    opponentDeck: GameCard[]
    playerSynergies: Synergy[]
    opponentSynergies: Synergy[]
    playerUsedCardIds: number[]
    opponentUsedCardIds: number[]
    playerCarryOverBonus: number
    opponentCarryOverBonus: number
    turns: TurnResult[]
    winner: MatchWinner | null
}

export interface CreateMatchInput {
    id: string
    playerDeck: GameCard[]
    opponentDeck: GameCard[]
    opponentName?: string
    rng?: RandomFn
}

export interface PlayTurnOutput {
    match: MatchState
    turnResult: TurnResult
}

export interface CustomOpponentChallenge {
    opponentName: string
    opponentDeckIds: number[]
}

export interface BattleAdapter {
    createMatch(opponent?: string | CustomOpponentChallenge): Promise<MatchState>
    playTurn(matchId: string, cardId: number): Promise<PlayTurnOutput>
    surrenderMatch(matchId: string): Promise<MatchState>
}
