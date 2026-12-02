import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import request from 'supertest'
import Server from '../../server.js'
import {
    clearCharacterCache,
    seedCharacterCache,
    type RawRickAndMortyCharacter
} from '../../services/characters.service.js'

const server = new Server()
const agent = request(server.app)

const RICK_SANCHEZ: RawRickAndMortyCharacter = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    gender: 'Male',
    species: 'Human',
    status: 'Alive',
    type: '',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    episode: ['ep-1', 'ep-2', 'ep-3']
}

const originalFetch = globalThis.fetch

describe('Characters & Health routes', () => {
    beforeEach(() => {
        clearCharacterCache()
        seedCharacterCache([RICK_SANCHEZ])
        globalThis.fetch = (async () =>
            new Response(
                JSON.stringify({
                    info: { count: 826, pages: 42, next: null, prev: null },
                    results: [RICK_SANCHEZ]
                }),
                { status: 200, headers: { 'content-type': 'application/json' } }
            )) as typeof fetch
    })

    afterEach(() => {
        globalThis.fetch = originalFetch
        clearCharacterCache()
    })
    it('returns 200 on GET /api/health and 404 JSON on unknown routes', async () => {
        const health = await agent.get('/api/health')
        assert.equal(health.status, 200)
        assert.deepEqual(health.body, { status: 'ok' })

        const missing = await agent.get('/api/does-not-exist')
        assert.equal(missing.status, 404)
        assert.deepEqual(missing.body, { error: 'Not Found' })
    })

    describe('GET CHARACTERS', () => {
        it('returns the first page of characters', async () => {
            const response = await agent.get('/api/characters')
            assert.equal(response.status, 200)
            assert.match(response.headers['content-type'], /json/)
        })

        it('includes the total character count', async () => {
            const response = await agent.get('/api/characters')
            const { info } = response.body
            assert.equal(info.count, 826)
        })
    })

    describe('GET CHARACTER', () => {
        it('returns a character by ID', async () => {
            const response = await agent.get('/api/character/1')
            assert.equal(response.status, 200)
            assert.match(response.headers['content-type'], /json/)
        })

        it('returns 400 when ID is invalid', async () => {
            const response = await agent.get('/api/character/invalid')
            assert.equal(response.status, 400)
        })

        it('returns Rick Sanchez for ID 1', async () => {
            const response = await agent.get('/api/character/1')
            assert.equal(response.body.name, 'Rick Sanchez')
        })
    })

    describe('GET CHARACTER DETAIL', () => {
        it('returns character detail', async () => {
            const response = await agent.get('/api/detail/1')
            assert.equal(response.status, 200)
            assert.match(response.headers['content-type'], /json/)
        })

        it('returns 400 when ID is invalid', async () => {
            const response = await agent.get('/api/detail/invalid')
            assert.equal(response.status, 400)
        })

        it('returns Earth (C-137) as the origin of ID 1', async () => {
            const response = await agent.get('/api/detail/1')
            assert.equal(response.body.origin.name, 'Earth (C-137)')
        })
    })
})
