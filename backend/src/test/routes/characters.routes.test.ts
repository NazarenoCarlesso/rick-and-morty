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

    describe('SEARCH CHARACTERS', () => {
        it('returns matching characters by name and serves repeated queries from TTL cache', async () => {
            let fetchCount = 0
            globalThis.fetch = (async () => {
                fetchCount += 1
                return new Response(
                    JSON.stringify({
                        info: { count: 2, pages: 1, next: null, prev: null },
                        results: [
                            RICK_SANCHEZ,
                            { ...RICK_SANCHEZ, id: 8, name: 'Adjudicator Rick' }
                        ]
                    }),
                    { status: 200, headers: { 'content-type': 'application/json' } }
                )
            }) as typeof fetch

            const first = await agent.get('/api/characters/search?q=rick&limit=1')
            assert.equal(first.status, 200)
            assert.equal(first.body.length, 1)
            assert.equal(first.body[0].name, 'Rick Sanchez')

            const second = await agent.get('/api/characters/search?q=RICK&limit=2')
            assert.equal(second.status, 200)
            assert.equal(second.body.length, 2)
            assert.equal(fetchCount, 1)
        })

        it('returns 200 empty array when upstream responds 404', async () => {
            globalThis.fetch = (async () =>
                new Response(JSON.stringify({ error: 'There is nothing here' }), {
                    status: 404,
                    headers: { 'content-type': 'application/json' }
                })) as typeof fetch

            const response = await agent.get('/api/characters/search?q=doesnotexist')
            assert.equal(response.status, 200)
            assert.deepEqual(response.body, [])
        })

        it('returns matching character when searching by numeric ID', async () => {
            const response = await agent.get('/api/characters/search?q=1')
            assert.equal(response.status, 200)
            assert.equal(response.body.length, 1)
            assert.equal(response.body[0].id, 1)
        })

        it('returns empty array for blank or single-char query without calling upstream', async () => {
            let fetchCalled = false
            globalThis.fetch = (async () => {
                fetchCalled = true
                return new Response('{}', { status: 200 })
            }) as typeof fetch

            const empty = await agent.get('/api/characters/search?q=')
            assert.equal(empty.status, 200)
            assert.deepEqual(empty.body, [])

            const short = await agent.get('/api/characters/search?q=r')
            assert.equal(short.status, 200)
            assert.deepEqual(short.body, [])
            assert.equal(fetchCalled, false)
        })
    })
})
