import type { GameCard } from '../cards/types.js'
import { DECK_SIZE, MAX_DECK_COST } from './constants.js'
import type { DeckValidationResult, Synergy } from './types.js'

export function validateDeck(cards: readonly GameCard[]): DeckValidationResult {
    const errors: string[] = []
    const totalCost = cards.reduce((sum, card) => sum + card.cost, 0)

    if (cards.length !== DECK_SIZE) {
        errors.push(`Deck must contain exactly ${DECK_SIZE} cards (received ${cards.length})`)
    }

    const uniqueIds = new Set(cards.map((card) => card.id))
    if (uniqueIds.size !== cards.length) {
        errors.push('Deck cannot contain duplicate cards')
    }

    if (totalCost > MAX_DECK_COST) {
        errors.push(`Deck total cost (${totalCost}) exceeds maximum allowed (${MAX_DECK_COST})`)
    }

    return {
        valid: errors.length === 0,
        totalCost,
        errors
    }
}

export function validateDeckOwnership(
    cardIds: readonly number[],
    ownedCardIds: readonly number[]
): { valid: boolean; missingCardIds: number[] } {
    const ownedSet = new Set(ownedCardIds)
    const missingCardIds = cardIds.filter((id) => !ownedSet.has(id))
    return {
        valid: missingCardIds.length === 0,
        missingCardIds
    }
}

export function calculateSynergies(cards: readonly GameCard[]): Synergy[] {
    const synergies: Synergy[] = []
    const bySpecies = new Map<string, number[]>()
    const byOrigin = new Map<string, number[]>()

    for (const card of cards) {
        if (card.species && card.species.toLowerCase() !== 'unknown') {
            const list = bySpecies.get(card.species) ?? []
            list.push(card.id)
            bySpecies.set(card.species, list)
        }

        if (card.originName && card.originName.toLowerCase() !== 'unknown') {
            const list = byOrigin.get(card.originName) ?? []
            list.push(card.id)
            byOrigin.set(card.originName, list)
        }
    }

    for (const [species, matchingCardIds] of bySpecies.entries()) {
        if (matchingCardIds.length >= 2) {
            const bonus = matchingCardIds.length >= 3 ? 2 : 1
            synergies.push({
                id: `species:${species.toLowerCase()}`,
                label: `${species} Squad (+${bonus} PWR)`,
                bonus,
                type: 'species',
                matchValue: species,
                matchingCardIds
            })
        }
    }

    for (const [origin, matchingCardIds] of byOrigin.entries()) {
        if (matchingCardIds.length >= 2) {
            synergies.push({
                id: `origin:${origin.toLowerCase()}`,
                label: `${origin} Bond (+1 PWR)`,
                bonus: 1,
                type: 'origin',
                matchValue: origin,
                matchingCardIds
            })
        }
    }

    return synergies
}

export function getCardSynergyBonus(cardId: number, synergies: readonly Synergy[]): number {
    return synergies.reduce(
        (sum, synergy) => (synergy.matchingCardIds.includes(cardId) ? sum + synergy.bonus : sum),
        0
    )
}

export function autoOptimizeDeck(ownedCards: readonly GameCard[]): number[] {
    if (ownedCards.length <= DECK_SIZE) {
        return ownedCards.map((c) => c.id)
    }

    const sorted = [...ownedCards].sort(
        (a, b) => b.basePower / b.cost - a.basePower / a.cost || b.basePower - a.basePower
    )
    const cheapest = [...ownedCards].sort((a, b) => a.cost - b.cost || b.basePower - a.basePower)

    const picked: GameCard[] = []
    let remainingCost = MAX_DECK_COST

    for (const candidate of sorted) {
        if (picked.length === DECK_SIZE) break
        const slotsLeftAfter = DECK_SIZE - picked.length - 1
        if (candidate.cost <= remainingCost - slotsLeftAfter) {
            picked.push(candidate)
            remainingCost -= candidate.cost
        }
    }

    if (picked.length < DECK_SIZE) {
        const pickedIds = new Set(picked.map((c) => c.id))
        for (const fallback of cheapest) {
            if (picked.length === DECK_SIZE) break
            if (!pickedIds.has(fallback.id)) {
                picked.push(fallback)
                pickedIds.add(fallback.id)
            }
        }
    }

    return picked.map((c) => c.id)
}
