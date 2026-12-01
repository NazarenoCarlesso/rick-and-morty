import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    MAX_CHARACTER_ID,
    isDomainError,
    isValidCharacterId,
    toCharacter,
    toCharacterDetail
} from '../../dist/index.js'

describe('shared/characters', () => {
    it('validates character IDs within bounds', () => {
        assert.equal(isValidCharacterId(1), true)
        assert.equal(isValidCharacterId(MAX_CHARACTER_ID), true)
        assert.equal(isValidCharacterId('42'), true)
        assert.equal(isValidCharacterId(0), false)
        assert.equal(isValidCharacterId(MAX_CHARACTER_ID + 1), false)
        assert.equal(isValidCharacterId('abc'), false)
        assert.equal(isValidCharacterId(1.5), false)
    })

    it('maps raw API data to Character and CharacterDetail', () => {
        const raw = {
            id: 1,
            name: 'Rick Sanchez',
            image: 'rick.png',
            gender: 'Male',
            species: 'Human',
            status: 'Alive',
            type: '',
            origin: { name: 'Earth (C-137)', url: 'https://example.com/1' },
            location: { name: 'Citadel of Ricks', url: 'https://example.com/3' },
            extraField: 'ignored'
        }

        assert.deepEqual(toCharacter(raw), {
            id: 1,
            name: 'Rick Sanchez',
            image: 'rick.png',
            gender: 'Male',
            species: 'Human',
            status: 'Alive'
        })

        assert.deepEqual(toCharacterDetail(raw), {
            id: 1,
            name: 'Rick Sanchez',
            image: 'rick.png',
            gender: 'Male',
            species: 'Human',
            status: 'Alive',
            type: '',
            origin: { name: 'Earth (C-137)', url: 'https://example.com/1' },
            location: { name: 'Citadel of Ricks', url: 'https://example.com/3' },
            episodeCount: 1
        })
    })

    it('fills safe defaults for missing optional fields and rejects invalid payloads', () => {
        assert.deepEqual(toCharacterDetail({ id: 5 }), {
            id: 5,
            name: '',
            image: '',
            gender: 'unknown',
            species: 'unknown',
            status: 'unknown',
            type: '',
            origin: { name: 'unknown', url: undefined },
            location: { name: 'unknown', url: undefined },
            episodeCount: 1
        })

        assert.throws(() => toCharacter(null), /Invalid character payload/)
        assert.throws(() => toCharacter({ id: 0 }), /valid id/)
        assert.equal(isDomainError(new Error('plain')), false)
    })
})
