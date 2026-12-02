import assert from 'node:assert/strict'
import { after, beforeEach, describe, it } from 'node:test'
import request from 'supertest'
import {
    INITIAL_PORTAL_FLUID,
    OPPONENT_PRESETS,
    STARTING_HP,
    STARTER_DECK_IDS
} from '@rick-and-morty/shared'
import { closeDb } from '../../db/client.js'
import Server from '../../server.js'
import { battleRepository } from '../../repositories/battle.repository.js'
import { progressionRepository } from '../../repositories/progression.repository.js'
import {
    clearCharacterCache,
    seedCharacterCache,
    type RawRickAndMortyCharacter
} from '../../services/characters.service.js'

const server = new Server()
const agent = request(server.app)

function buildSeedCharacters(ids: readonly number[]): RawRickAndMortyCharacter[] {
    return [...new Set(ids)].map((id) => ({
        id,
        name: `Character ${id}`,
        image: `https://example.com/${id}.jpeg`,
        gender: 'Male',
        species: id % 2 === 0 ? 'Human' : 'Alien',
        status: 'Alive',
        type: '',
        origin: { name: 'Earth (C-137)', url: '' },
        location: { name: 'Citadel of Ricks', url: '' },
        episode: ['ep-1', 'ep-2', 'ep-3']
    }))
}

describe('Battle routes', () => {
    beforeEach(async () => {
        await battleRepository.reset()
        await progressionRepository.reset()
        clearCharacterCache()
        const allIds = [
            ...STARTER_DECK_IDS,
            ...OPPONENT_PRESETS.flatMap((preset) => preset.cardIds)
        ]
        seedCharacterCache(buildSeedCharacters(allIds))
    })

    after(async () => {
        await closeDb()
    })

    it('creates a match against a preset opponent and fetches it by ID', async () => {
        const created = await agent
            .post('/api/battle/matches')
            .send({ opponentPresetId: 'smith-family' })
        assert.equal(created.status, 201)
        assert.equal(created.body.opponentName, 'Smith Family')
        assert.equal(created.body.playerHp, STARTING_HP)
        assert.equal(created.body.opponentHp, STARTING_HP)

        const fetched = await agent.get(`/api/battle/matches/${created.body.id}`)
        assert.equal(fetched.status, 200)
        assert.equal(fetched.body.id, created.body.id)

        const missing = await agent.get('/api/battle/matches/non-existent')
        assert.equal(missing.status, 404)

        const badPreset = await agent
            .post('/api/battle/matches')
            .send({ opponentPresetId: 'unknown-preset' })
        assert.equal(badPreset.status, 404)
    })

    it('plays turns until completion, awards Portal Fluid, and blocks replaying cards', async () => {
        const created = await agent
            .post('/api/battle/matches')
            .send({ opponentPresetId: 'galactic-aliens' })
        const matchId: string = created.body.id

        const firstTurn = await agent
            .post(`/api/battle/matches/${matchId}/turn`)
            .send({ cardId: STARTER_DECK_IDS[0] })
        assert.equal(firstTurn.status, 200)
        assert.equal(firstTurn.body.turnResult.turn, 1)

        // Replaying the same card returns 409 Conflict via DomainError
        const replay = await agent
            .post(`/api/battle/matches/${matchId}/turn`)
            .send({ cardId: STARTER_DECK_IDS[0] })
        assert.equal(replay.status, 409)
        assert.equal(replay.body.code, 'CARD_ALREADY_PLAYED')

        // Finish remaining turns until KO or deck exhaustion
        let latest = firstTurn.body
        for (const cardId of STARTER_DECK_IDS.slice(1)) {
            if (latest.match.status === 'finished') break
            const res = await agent
                .post(`/api/battle/matches/${matchId}/turn`)
                .send({ cardId })
            assert.equal(res.status, 200)
            latest = res.body
        }

        assert.equal(latest.match.status, 'finished')
        assert.ok(latest.reward)
        assert.ok(latest.reward.totalReward > 0)

        const profileAfter = await agent.get('/api/progression/profile')
        assert.equal(
            profileAfter.body.portalFluid,
            INITIAL_PORTAL_FLUID + latest.reward.totalReward
        )
    })

    it('surrenders an in-progress match with 0 PF reward, records a loss, and blocks re-surrender', async () => {
        const created = await agent
            .post('/api/battle/matches')
            .send({ opponentPresetId: 'smith-family' })
        assert.equal(created.status, 201)
        const matchId: string = created.body.id

        const surrendered = await agent.post(`/api/battle/matches/${matchId}/surrender`)
        assert.equal(surrendered.status, 200)
        assert.equal(surrendered.body.status, 'finished')
        assert.equal(surrendered.body.endReason, 'surrender')
        assert.equal(surrendered.body.winner, 'opponent')

        const profileAfter = await agent.get('/api/progression/profile')
        assert.equal(profileAfter.body.portalFluid, INITIAL_PORTAL_FLUID)
        assert.equal(profileAfter.body.stats.losses, 1)
        assert.equal(profileAfter.body.stats.currentStreak, 0)

        const secondSurrender = await agent.post(`/api/battle/matches/${matchId}/surrender`)
        assert.equal(secondSurrender.status, 409)
        assert.equal(secondSurrender.body.code, 'MATCH_FINISHED')

        const missing = await agent.post('/api/battle/matches/non-existent/surrender')
        assert.equal(missing.status, 404)
    })
})
