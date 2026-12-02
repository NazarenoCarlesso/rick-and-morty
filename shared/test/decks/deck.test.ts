import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DECK_SIZE,
    MAX_DECK_COST,
    OPPONENT_PRESETS,
    STARTER_DECK_IDS,
    autoOptimizeDeck,
    calculateSynergies,
    getCardSynergyBonus,
    validateDeck,
    validateDeckOwnership
} from '../../dist/index.js'
import { makeGameCard, makeValidDeck } from '../fixtures/gameFixtures.js'

describe('shared/decks', () => {
    it('accepts a valid 8-card deck within cost budget', () => {
        const deck = makeValidDeck(1)
        const result = validateDeck(deck)
        assert.equal(result.valid, true)
        assert.equal(result.totalCost, 18)
        assert.deepEqual(result.errors, [])
    })

    it('rejects decks with wrong size, duplicate IDs, or excessive cost', () => {
        const tooShort = validateDeck(makeValidDeck(1).slice(0, 5))
        assert.equal(tooShort.valid, false)

        const withDupes = makeValidDeck(1)
        withDupes[1] = withDupes[0]
        assert.equal(validateDeck(withDupes).valid, false)

        const expensive = Array.from({ length: DECK_SIZE }, (_, idx) =>
            makeGameCard({ id: idx + 1, cost: 4 })
        )
        const expensiveResult = validateDeck(expensive)
        assert.equal(expensiveResult.valid, false)
        assert.ok(expensiveResult.totalCost > MAX_DECK_COST)
    })

    it('validates deck ownership against player collection', () => {
        assert.deepEqual(validateDeckOwnership([1, 2, 3], [1, 2, 3, 4]), {
            valid: true,
            missingCardIds: []
        })
        assert.deepEqual(validateDeckOwnership([1, 2, 99], [1, 2, 3]), {
            valid: false,
            missingCardIds: [99]
        })
    })

    it('calculates species and origin synergies while ignoring unknown values', () => {
        const deck = [
            makeGameCard({ id: 1, species: 'Alien', originName: 'Gazorpazorp' }),
            makeGameCard({ id: 2, species: 'Alien', originName: 'Gazorpazorp' }),
            makeGameCard({ id: 3, species: 'Alien', originName: 'unknown' }),
            makeGameCard({ id: 4, species: 'Robot', originName: 'unknown' }),
            makeGameCard({ id: 5, species: 'Human', originName: 'Earth (C-137)' })
        ]

        const synergies = calculateSynergies(deck)
        assert.equal(synergies.length, 2)
        assert.equal(getCardSynergyBonus(1, synergies), 3)
        assert.equal(getCardSynergyBonus(3, synergies), 2)
        assert.equal(getCardSynergyBonus(5, synergies), 0)
    })

    it('defines valid 8-card starter and opponent presets', () => {
        assert.equal(STARTER_DECK_IDS.length, DECK_SIZE)
        for (const preset of OPPONENT_PRESETS) {
            assert.equal(preset.cardIds.length, DECK_SIZE)
            assert.equal(new Set(preset.cardIds).size, DECK_SIZE)
        }
    })

    it('returns all owned card IDs when collection size is at or below DECK_SIZE', () => {
        const smallCollection = [
            makeGameCard({ id: 10, cost: 2, basePower: 5 }),
            makeGameCard({ id: 20, cost: 3, basePower: 7 })
        ]
        assert.deepEqual(autoOptimizeDeck(smallCollection), [10, 20])
    })

    it('auto-optimizes a valid 8-card deck within energy budget prioritizing power-to-cost efficiency', () => {
        const collection = [
            makeGameCard({ id: 1, cost: 1, basePower: 4 }),
            makeGameCard({ id: 2, cost: 2, basePower: 7 }),
            makeGameCard({ id: 3, cost: 2, basePower: 6 }),
            makeGameCard({ id: 4, cost: 3, basePower: 9 }),
            makeGameCard({ id: 5, cost: 3, basePower: 8 }),
            makeGameCard({ id: 6, cost: 2, basePower: 5 }),
            makeGameCard({ id: 7, cost: 2, basePower: 5 }),
            makeGameCard({ id: 8, cost: 1, basePower: 3 }),
            makeGameCard({ id: 9, cost: 5, basePower: 6 }),
            makeGameCard({ id: 10, cost: 4, basePower: 5 })
        ]

        const pickedIds = autoOptimizeDeck(collection)
        const pickedCards = pickedIds.map((id) => collection.find((c) => c.id === id)!)
        const validation = validateDeck(pickedCards)

        assert.equal(pickedIds.length, DECK_SIZE)
        assert.equal(validation.valid, true)
        assert.ok(validation.totalCost <= MAX_DECK_COST)
        assert.equal(pickedIds.includes(1), true)
        assert.equal(pickedIds.includes(9), false)
    })

    it('falls back to cheapest cards when high-efficiency cards exceed budget', () => {
        const collection = Array.from({ length: 10 }, (_, idx) =>
            makeGameCard({ id: idx + 1, cost: 4, basePower: 10 + idx })
        )

        const pickedIds = autoOptimizeDeck(collection)
        assert.equal(pickedIds.length, DECK_SIZE)
        assert.equal(new Set(pickedIds).size, DECK_SIZE)
    })
})
