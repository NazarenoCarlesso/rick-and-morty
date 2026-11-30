import assert from 'node:assert/strict'
import { after, beforeEach, describe, it } from 'node:test'
import request from 'supertest'
import type { Favorite } from '@rick-and-morty/shared'
import { closeDb } from '../../db/client.js'
import Server from '../../server.js'
import { favoritesRepository } from '../../repositories/favorites.repository.js'

const server = new Server()
const agent = request(server.app)

const rick: Favorite = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    species: 'Human',
    gender: 'Male',
    status: 'Alive'
}

const birdperson: Favorite = {
    id: 47,
    name: 'Birdperson',
    image: 'https://rickandmortyapi.com/api/character/avatar/47.jpeg',
    species: 'Alien',
    gender: 'Male',
    status: 'Dead'
}

describe('Favorites routes', () => {
    beforeEach(async () => {
        await favoritesRepository.reset()
    })

    after(async () => {
        await closeDb()
    })

    it('returns an empty list initially', async () => {
        const res = await agent.get('/api/favorites')
        assert.equal(res.status, 200)
        assert.deepEqual(res.body, [])
    })

    it('creates a normalized favorite and prevents duplicates', async () => {
        const created = await agent.post('/api/favorites').send(rick)
        assert.equal(created.status, 201)
        assert.deepEqual(created.body, rick)

        const duplicate = await agent.post('/api/favorites').send(rick)
        assert.equal(duplicate.status, 409)
    })

    it('returns 400 with DomainError code for invalid favorite payloads', async () => {
        const res = await agent.post('/api/favorites').send({ id: -1, name: '' })
        assert.equal(res.status, 400)
        assert.equal(res.body.code, 'INVALID_FAVORITE')
        assert.ok(res.body.error)
    })

    it('filters and orders favorites via query params', async () => {
        await agent.post('/api/favorites').send(birdperson)
        await agent.post('/api/favorites').send(rick)

        const aliens = await agent.get('/api/favorites?species=Alien')
        assert.equal(aliens.status, 200)
        assert.deepEqual((aliens.body as Favorite[]).map((c) => c.id), [47])

        const ascending = await agent.get('/api/favorites?order=Ascending')
        assert.equal(ascending.status, 200)
        assert.deepEqual((ascending.body as Favorite[]).map((c) => c.id), [1, 47])
    })

    it('deletes an existing favorite and returns 404 if missing', async () => {
        await agent.post('/api/favorites').send(rick)

        const deleted = await agent.delete('/api/favorites/1')
        assert.equal(deleted.status, 200)
        assert.equal(deleted.body.id, 1)

        const missing = await agent.delete('/api/favorites/1')
        assert.equal(missing.status, 404)
    })
})
