import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { deriveGameCard, deriveRarity, deriveTrait } from '../../dist/index.js'
import { makeCharacter } from '../fixtures/gameFixtures.js'

describe('shared/cards', () => {
    it('derives rarity tiers from episode count', () => {
        assert.equal(deriveRarity(1), 'common')
        assert.equal(deriveRarity(2), 'common')
        assert.equal(deriveRarity(3), 'rare')
        assert.equal(deriveRarity(7), 'rare')
        assert.equal(deriveRarity(8), 'epic')
        assert.equal(deriveRarity(20), 'epic')
        assert.equal(deriveRarity(21), 'legendary')
        assert.equal(deriveRarity(51), 'legendary')
    })

    it('derives trait from character status', () => {
        assert.equal(deriveTrait('Alive'), 'steady')
        assert.equal(deriveTrait('Dead'), 'last_breath')
        assert.equal(deriveTrait('unknown'), 'chaos')
    })

    it('deterministically derives stats, cost, and origin for a GameCard', () => {
        const rick = deriveGameCard(makeCharacter({ id: 1, status: 'Alive' }), 51)
        assert.equal(rick.rarity, 'legendary')
        assert.equal(rick.cost, 4)
        assert.ok(rick.basePower >= 9 && rick.basePower <= 10)
        assert.equal(rick.trait, 'steady')
        assert.equal(rick.originName, 'Earth (C-137)')

        const sameRick = deriveGameCard(makeCharacter({ id: 1, status: 'Alive' }), 51)
        assert.deepEqual(rick, sameRick)
    })
})
