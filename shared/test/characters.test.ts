import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DEFAULT_SEARCH_LIMIT,
    MAX_CHARACTER_ID,
    MAX_SEARCH_LIMIT,
    normalizeSearchLimit,
    parseCharacterSearchQuery
} from '../src/index.js'

describe('shared/characters search helpers', () => {
    it('returns empty for blank or whitespace-only input', () => {
        assert.deepEqual(parseCharacterSearchQuery(''), { kind: 'empty' })
        assert.deepEqual(parseCharacterSearchQuery('   '), { kind: 'empty' })
    })

    it('returns id for valid numeric strings within bounds', () => {
        assert.deepEqual(parseCharacterSearchQuery('1'), { kind: 'id', id: 1 })
        assert.deepEqual(parseCharacterSearchQuery(' 42 '), { kind: 'id', id: 42 })
        assert.deepEqual(parseCharacterSearchQuery(String(MAX_CHARACTER_ID)), {
            kind: 'id',
            id: MAX_CHARACTER_ID
        })
    })

    it('returns empty for out-of-range numeric strings', () => {
        assert.deepEqual(parseCharacterSearchQuery('0'), { kind: 'empty' })
        assert.deepEqual(parseCharacterSearchQuery(String(MAX_CHARACTER_ID + 1)), { kind: 'empty' })
    })

    it('returns empty for single-character text queries', () => {
        assert.deepEqual(parseCharacterSearchQuery('r'), { kind: 'empty' })
        assert.deepEqual(parseCharacterSearchQuery(' m '), { kind: 'empty' })
    })

    it('returns trimmed name for text queries of length >= 2', () => {
        assert.deepEqual(parseCharacterSearchQuery('  Rick Sanchez  '), {
            kind: 'name',
            name: 'Rick Sanchez'
        })
        assert.deepEqual(parseCharacterSearchQuery('C-137'), {
            kind: 'name',
            name: 'C-137'
        })
    })

    it('normalizes and clamps search limits', () => {
        assert.equal(normalizeSearchLimit(), DEFAULT_SEARCH_LIMIT)
        assert.equal(normalizeSearchLimit(Number.NaN), DEFAULT_SEARCH_LIMIT)
        assert.equal(normalizeSearchLimit(0), 1)
        assert.equal(normalizeSearchLimit(-5), 1)
        assert.equal(normalizeSearchLimit(5.9), 5)
        assert.equal(normalizeSearchLimit(100), MAX_SEARCH_LIMIT)
    })
})
