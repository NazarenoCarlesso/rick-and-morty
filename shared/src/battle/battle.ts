import { DomainError } from '../errors.js'
import type { GameCard } from '../cards/types.js'
import { calculateSynergies, getCardSynergyBonus, validateDeck } from '../decks/deck.js'
import type { Synergy } from '../decks/types.js'
import {
    DIMENSIONS,
    DIMENSIONS_PER_MATCH,
    LAST_BREATH_BONUS,
    MAX_TURNS,
    STARTING_HP,
    STEADY_BONUS,
    TURNS_PER_DIMENSION
} from './constants.js'
import type {
    CreateMatchInput,
    Dimension,
    MatchEndReason,
    MatchState,
    MatchWinner,
    PlayTurnOutput,
    PowerBreakdown,
    RandomFn,
    TurnResult
} from './types.js'

export function getDimensionBonus(card: GameCard, dimension: Dimension): number {
    switch (dimension.id) {
        case 'boost_humans':
            return card.species === 'Human' ? 2 : 0
        case 'boost_aliens':
            return card.species === 'Alien' ? 2 : 0
        case 'boost_high_rarity':
            return card.rarity === 'epic' || card.rarity === 'legendary' ? 2 : 0
        case 'boost_common':
            return card.rarity === 'common' ? 3 : 0
        case 'boost_chaos':
            return card.trait === 'chaos' ? 2 : 0
        case 'invert_power':
            return 0
    }
}

export function getTraitBonus(card: GameCard, rng: RandomFn): number {
    if (card.trait === 'steady') return STEADY_BONUS
    if (card.trait === 'chaos') return Math.floor(rng() * 4)
    return 0
}

export function calculateCardPower(
    card: GameCard,
    dimension: Dimension,
    synergies: readonly Synergy[],
    carryOverBonus: number,
    rng: RandomFn
): PowerBreakdown {
    const dimensionBonus = getDimensionBonus(card, dimension)
    const synergyBonus = getCardSynergyBonus(card.id, synergies)
    const traitBonus = getTraitBonus(card, rng)
    const totalPower =
        card.basePower + dimensionBonus + synergyBonus + traitBonus + carryOverBonus

    return {
        basePower: card.basePower,
        dimensionBonus,
        synergyBonus,
        traitBonus,
        carryOverBonus,
        totalPower
    }
}

export function selectMatchDimensions(rng: RandomFn = Math.random): Dimension[] {
    const pool = [...DIMENSIONS]
    const selected: Dimension[] = []

    for (let i = 0; i < DIMENSIONS_PER_MATCH; i++) {
        const index = Math.floor(rng() * pool.length)
        const [picked] = pool.splice(index, 1)
        selected.push(picked)
    }

    return selected
}

export function getActiveDimension(match: MatchState): Dimension {
    const index = Math.min(
        match.dimensions.length - 1,
        Math.floor((match.currentTurn - 1) / TURNS_PER_DIMENSION)
    )
    return match.dimensions[index]
}

export function getNextDimension(match: MatchState): Dimension | null {
    const currentIndex = Math.floor((match.currentTurn - 1) / TURNS_PER_DIMENSION)
    return match.dimensions[currentIndex + 1] ?? null
}

export function createMatch({
    id,
    playerDeck,
    opponentDeck,
    opponentName = 'Multiverse Rival',
    rng = Math.random
}: CreateMatchInput): MatchState {
    const playerValidation = validateDeck(playerDeck)
    if (!playerValidation.valid) {
        throw new DomainError('INVALID_DECK', `Invalid player deck: ${playerValidation.errors.join('; ')}`)
    }

    const opponentValidation = validateDeck(opponentDeck)
    if (!opponentValidation.valid) {
        throw new DomainError('INVALID_DECK', `Invalid opponent deck: ${opponentValidation.errors.join('; ')}`)
    }

    return {
        id,
        opponentName,
        status: 'in_progress',
        endReason: null,
        currentTurn: 1,
        dimensions: selectMatchDimensions(rng),
        playerHp: STARTING_HP,
        opponentHp: STARTING_HP,
        playerDeck: [...playerDeck],
        opponentDeck: [...opponentDeck],
        playerSynergies: calculateSynergies(playerDeck),
        opponentSynergies: calculateSynergies(opponentDeck),
        playerUsedCardIds: [],
        opponentUsedCardIds: [],
        playerCarryOverBonus: 0,
        opponentCarryOverBonus: 0,
        turns: [],
        winner: null
    }
}

export function chooseAiCard(
    availableCards: readonly GameCard[],
    dimension: Dimension,
    synergies: readonly Synergy[],
    carryOverBonus: number
): GameCard {
    if (availableCards.length === 0) {
        throw new Error('No available cards for AI opponent')
    }

    const expectedRng: RandomFn = () => 0.5
    const scored = availableCards.map((card) => ({
        card,
        expectedPower: calculateCardPower(card, dimension, synergies, carryOverBonus, expectedRng).totalPower
    }))

    scored.sort((a, b) => (
        dimension.id === 'invert_power'
            ? a.expectedPower - b.expectedPower
            : b.expectedPower - a.expectedPower
    ))

    return scored[0].card
}

function determineTurnWinner(
    playerTotal: number,
    opponentTotal: number,
    dimension: Dimension
): MatchWinner {
    if (playerTotal === opponentTotal) return 'draw'
    if (dimension.id === 'invert_power') {
        return playerTotal < opponentTotal ? 'player' : 'opponent'
    }
    return playerTotal > opponentTotal ? 'player' : 'opponent'
}

export function playTurn(
    match: MatchState,
    playerCardId: number,
    rng: RandomFn = Math.random
): PlayTurnOutput {
    if (match.status !== 'in_progress') {
        throw new DomainError('MATCH_FINISHED', 'Match is already finished')
    }

    if (match.playerUsedCardIds.includes(playerCardId)) {
        throw new DomainError('CARD_ALREADY_PLAYED', `Card ${playerCardId} has already been played in this match`)
    }

    const playerCard = match.playerDeck.find((card) => card.id === playerCardId)
    if (!playerCard) {
        throw new DomainError('CARD_NOT_IN_DECK', `Card ${playerCardId} is not in the player deck`)
    }

    const availableOpponentCards = match.opponentDeck.filter(
        (card) => !match.opponentUsedCardIds.includes(card.id)
    )
    const dimension = getActiveDimension(match)
    const opponentCard = chooseAiCard(
        availableOpponentCards,
        dimension,
        match.opponentSynergies,
        match.opponentCarryOverBonus
    )

    const playerBreakdown = calculateCardPower(
        playerCard,
        dimension,
        match.playerSynergies,
        match.playerCarryOverBonus,
        rng
    )
    const opponentBreakdown = calculateCardPower(
        opponentCard,
        dimension,
        match.opponentSynergies,
        match.opponentCarryOverBonus,
        rng
    )

    const turnWinner = determineTurnWinner(
        playerBreakdown.totalPower,
        opponentBreakdown.totalPower,
        dimension
    )
    const damage =
        turnWinner === 'draw'
            ? 0
            : Math.abs(playerBreakdown.totalPower - opponentBreakdown.totalPower)

    const nextPlayerHp =
        turnWinner === 'opponent' ? Math.max(0, match.playerHp - damage) : match.playerHp
    const nextOpponentHp =
        turnWinner === 'player' ? Math.max(0, match.opponentHp - damage) : match.opponentHp

    const turnResult: TurnResult = {
        turn: match.currentTurn,
        dimension,
        playerCard,
        opponentCard,
        playerBreakdown,
        opponentBreakdown,
        winner: turnWinner,
        damage,
        playerHpAfter: nextPlayerHp,
        opponentHpAfter: nextOpponentHp
    }

    const isKo = nextPlayerHp === 0 || nextOpponentHp === 0
    const isDeckExhausted = match.currentTurn >= MAX_TURNS
    const isFinished = isKo || isDeckExhausted

    let endReason: MatchEndReason = null
    let matchWinner: MatchWinner | null = null

    if (isFinished) {
        endReason = isKo ? 'ko' : 'deck_exhausted'
        if (nextPlayerHp > nextOpponentHp) matchWinner = 'player'
        else if (nextOpponentHp > nextPlayerHp) matchWinner = 'opponent'
        else matchWinner = 'draw'
    }

    const nextMatch: MatchState = {
        ...match,
        status: isFinished ? 'finished' : 'in_progress',
        endReason,
        currentTurn: isFinished ? match.currentTurn : match.currentTurn + 1,
        playerHp: nextPlayerHp,
        opponentHp: nextOpponentHp,
        playerUsedCardIds: [...match.playerUsedCardIds, playerCard.id],
        opponentUsedCardIds: [...match.opponentUsedCardIds, opponentCard.id],
        playerCarryOverBonus:
            turnWinner === 'opponent' && playerCard.trait === 'last_breath' ? LAST_BREATH_BONUS : 0,
        opponentCarryOverBonus:
            turnWinner === 'player' && opponentCard.trait === 'last_breath' ? LAST_BREATH_BONUS : 0,
        turns: [...match.turns, turnResult],
        winner: matchWinner
    }

    return { match: nextMatch, turnResult }
}

export function surrenderMatch(match: MatchState): MatchState {
    if (match.status !== 'in_progress') {
        throw new DomainError('MATCH_FINISHED', 'Match is already finished')
    }

    return {
        ...match,
        status: 'finished',
        endReason: 'surrender',
        winner: 'opponent'
    }
}
