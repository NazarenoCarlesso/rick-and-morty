import assert from 'node:assert/strict'
import { after, beforeEach, describe, it } from 'node:test'
import request from 'supertest'
import {
    INITIAL_PORTAL_FLUID,
    OPPONENT_PRESETS,
    PORTAL_PACK_SIZE,
    STARTER_DECK_IDS
} from '@rick-and-morty/shared'
import { closeDb } from '../../db/client.js'
import Server from '../../server.js'
import { progressionRepository } from '../../repositories/progression.repository.js'
import {
    clearCharacterCache,
    seedCharacterCache,
    type RawRickAndMortyCharacter
} from '../../services/characters.service.js'

const server = new Server()
const agent = request(server.app)

function buildSeedCharacters(ids: readonly number[]): RawRickAndMortyCharacter[] {
    return ids.map((id, idx) => ({
        id,
        name: `Character ${id}`,
        image: `https://example.com/${id}.jpeg`,
        gender: 'Male',
        species: 'Human',
        status: 'Alive',
        type: '',
        origin: { name: 'Earth (C-137)', url: '' },
        location: { name: 'Citadel of Ricks', url: '' },
        episode: Array.from({ length: idx < 4 ? 3 : 1 }, (_, i) => `ep-${i}`)
    }))
}

describe('Progression routes', () => {
    beforeEach(async () => {
        await progressionRepository.reset()
        clearCharacterCache()
        seedCharacterCache(buildSeedCharacters([...STARTER_DECK_IDS, 99]))
    })

    after(async () => {
        await closeDb()
    })

    it('returns the initial player profile and opponent presets', async () => {
        const profileRes = await agent.get('/api/progression/profile')
        assert.equal(profileRes.status, 200)
        assert.equal(profileRes.body.portalFluid, INITIAL_PORTAL_FLUID)
        assert.deepEqual(profileRes.body.activeDeckIds, [...STARTER_DECK_IDS])

        const presetsRes = await agent.get('/api/progression/presets')
        assert.equal(presetsRes.status, 200)
        assert.equal(presetsRes.body.length, OPPONENT_PRESETS.length)
    })

    it('opens a 5-card Portal Pack and returns 400 when Portal Fluid is insufficient', async () => {
        const firstPack = await agent.post('/api/progression/packs/open')
        assert.equal(firstPack.status, 200)
        assert.equal(firstPack.body.pulledCardIds.length, PORTAL_PACK_SIZE)

        const secondPack = await agent.post('/api/progression/packs/open')
        assert.equal(secondPack.status, 400)
        assert.equal(secondPack.body.code, 'INSUFFICIENT_PORTAL_FLUID')
    })

    it('validates and saves an owned 8-card deck, rejecting invalid or unowned decks', async () => {
        const validRes = await agent
            .put('/api/progression/deck')
            .send({ cardIds: [...STARTER_DECK_IDS] })
        assert.equal(validRes.status, 200)
        assert.deepEqual(validRes.body.activeDeckIds, [...STARTER_DECK_IDS])

        const badBody = await agent.put('/api/progression/deck').send({ cardIds: 'invalid' })
        assert.equal(badBody.status, 400)

        const unowned = await agent
            .put('/api/progression/deck')
            .send({ cardIds: [...STARTER_DECK_IDS.slice(0, 7), 99] })
        assert.equal(unowned.status, 400)
        assert.equal(unowned.body.code, 'DECK_OWNERSHIP_ERROR')
    })
})
