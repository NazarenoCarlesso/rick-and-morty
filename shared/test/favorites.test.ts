import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DEFAULT_FAVORITES_FILTER,
    filterAndSortFavorites,
    hasFavorite,
    normalizeFavorite,
    type Favorite
} from '../dist/index.js'

const sampleCharacters: Favorite[] = [
    { id: 2, name: 'Morty Smith', image: 'morty.png', gender: 'Male', species: 'Human', status: 'Alive' },
    { id: 1, name: 'Rick Sanchez', image: 'rick.png', gender: 'Male', species: 'Human', status: 'Alive' },
    { id: 47, name: 'Birdperson', image: 'bird.png', gender: 'Male', species: 'Alien', status: 'Dead' },
    { id: 3, name: 'Summer Smith', image: 'summer.png', gender: 'Female', species: 'Human', status: 'Alive' }
]

describe('shared/favorites', () => {
    it('normalizes valid favorite payloads and fills optional metadata defaults', () => {
        const result = normalizeFavorite({ id: '1', name: '  Rick Sanchez  ', image: 'rick.png' })
        assert.deepEqual(result, {
            id: 1,
            name: 'Rick Sanchez',
            image: 'rick.png',
            species: 'unknown',
            gender: 'unknown',
            status: 'unknown'
        })
    })

    it('rejects invalid favorite payloads', () => {
        assert.throws(() => normalizeFavorite(null), /object/)
        assert.throws(() => normalizeFavorite({ id: 0, name: 'Rick' }), /positive integer/)
        assert.throws(() => normalizeFavorite({ id: 1, name: '   ' }), /non-empty name/)
    })

    it('detects duplicate favorites by numeric id', () => {
        assert.equal(hasFavorite(sampleCharacters, 47), true)
        assert.equal(hasFavorite(sampleCharacters, '47'), true)
        assert.equal(hasFavorite(sampleCharacters, 999), false)
    })

    it('filters by gender, species, and status', () => {
        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { ...DEFAULT_FAVORITES_FILTER, gender: 'Female' }).map((c) => c.id),
            [3]
        )
        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { ...DEFAULT_FAVORITES_FILTER, species: 'Alien' }).map((c) => c.id),
            [47]
        )
        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { ...DEFAULT_FAVORITES_FILTER, status: 'Dead' }).map((c) => c.id),
            [47]
        )
    })

    it('orders favorites without mutating the input array', () => {
        const originalIds = sampleCharacters.map((c) => c.id)

        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { order: 'Oldest' }).map((c) => c.id),
            [2, 1, 47, 3]
        )
        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { order: 'Newest' }).map((c) => c.id),
            [3, 47, 1, 2]
        )
        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { order: 'Ascending' }).map((c) => c.id),
            [1, 2, 3, 47]
        )
        assert.deepEqual(
            filterAndSortFavorites(sampleCharacters, { order: 'Descending' }).map((c) => c.id),
            [47, 3, 2, 1]
        )
        assert.deepEqual(sampleCharacters.map((c) => c.id), originalIds)
    })
})
