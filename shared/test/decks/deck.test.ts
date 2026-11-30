import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DECK_SIZE,
    MAX_DECK_COST,
    OPPONENT_PRESETS,
    STARTER_DECK_IDS,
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
})
