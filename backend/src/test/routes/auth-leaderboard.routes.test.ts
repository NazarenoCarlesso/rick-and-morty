import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import request from 'supertest'
import { createInitialProfile } from '@rick-and-morty/shared'
import Server from '../../server.js'
import { battleRepository } from '../../repositories/battle.repository.js'
import { favoritesRepository } from '../../repositories/favorites.repository.js'
import { progressionRepository } from '../../repositories/progression.repository.js'
import { usersRepository } from '../../repositories/users.repository.js'

const server = new Server()
const agent = request(server.app)

describe('Auth & Leaderboard routes', () => {
    beforeEach(async () => {
        await battleRepository.reset()
        await favoritesRepository.reset()
        await progressionRepository.reset()
        await usersRepository.reset()
    })

    afterEach(async () => {
        await battleRepository.reset()
        await favoritesRepository.reset()
        await progressionRepository.reset()
        await usersRepository.reset()
    })

    it('registers, authenticates via HttpOnly cookie, logs out, and logs back in', async () => {
        const anonymous = await agent.get('/api/auth/me')
        assert.equal(anonymous.status, 200)
        assert.equal(anonymous.body, null)

        const badEmail = await agent.post('/api/auth/register').send({
            email: 'not-an-email',
            password: 'secret123',
            displayName: 'Rick'
        })
        assert.equal(badEmail.status, 400)

        const registered = await agent.post('/api/auth/register').send({
            email: 'rick@citadel.io',
            password: 'portal-password',
            displayName: 'Rick C-137'
        })
        assert.equal(registered.status, 201)
        assert.equal(registered.body.email, 'rick@citadel.io')
        assert.equal(registered.body.displayName, 'Rick C-137')
        assert.equal('passwordHash' in registered.body, false)

        const cookies = registered.headers['set-cookie']
        assert.ok(Array.isArray(cookies) && cookies.length > 0)
        assert.match(cookies[0], /rm_session=/)
        assert.match(cookies[0], /HttpOnly/i)

        const duplicate = await agent.post('/api/auth/register').send({
            email: 'RICK@citadel.io',
            password: 'portal-password',
            displayName: 'Duplicate Rick'
        })
        assert.equal(duplicate.status, 409)

        const me = await agent.get('/api/auth/me').set('Cookie', cookies)
        assert.equal(me.status, 200)
        assert.equal(me.body.id, registered.body.id)

        const logout = await agent.post('/api/auth/logout').set('Cookie', cookies)
        assert.equal(logout.status, 204)

        const badLogin = await agent.post('/api/auth/login').send({
            email: 'rick@citadel.io',
            password: 'wrong-password'
        })
        assert.equal(badLogin.status, 401)

        const login = await agent.post('/api/auth/login').send({
            email: 'rick@citadel.io',
            password: 'portal-password'
        })
        assert.equal(login.status, 200)
        assert.equal(login.body.id, registered.body.id)
    })

    it('isolates favorites between different authenticated users', async () => {
        const userA = await agent.post('/api/auth/register').send({
            email: 'morty@citadel.io',
            password: 'password123',
            displayName: 'Morty'
        })
        const userB = await agent.post('/api/auth/register').send({
            email: 'summer@citadel.io',
            password: 'password123',
            displayName: 'Summer'
        })

        const cookieA = userA.headers['set-cookie']
        const cookieB = userB.headers['set-cookie']

        const created = await agent
            .post('/api/favorites')
            .set('Cookie', cookieA)
            .send({
                id: 1,
                name: 'Rick Sanchez',
                image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
                species: 'Human',
                gender: 'Male',
                status: 'Alive'
            })
        assert.equal(created.status, 201)

        const favsA = await agent.get('/api/favorites').set('Cookie', cookieA)
        const favsB = await agent.get('/api/favorites').set('Cookie', cookieB)
        assert.equal(favsA.body.length, 1)
        assert.equal(favsB.body.length, 0)
    })

    it('returns ranked leaderboard entries sorted by criteria and excludes default guest', async () => {
        // Trigger default guest profile creation
        await progressionRepository.get()

        const rick = await agent.post('/api/auth/register').send({
            email: 'rick@citadel.io',
            password: 'password123',
            displayName: 'Rick C-137'
        })
        const morty = await agent.post('/api/auth/register').send({
            email: 'morty@citadel.io',
            password: 'password123',
            displayName: 'Evil Morty'
        })

        const base = createInitialProfile()
        await progressionRepository.save(
            {
                ...base,
                portalFluid: 350,
                stats: { wins: 8, losses: 2, draws: 0, currentStreak: 2, bestStreak: 4 }
            },
            rick.body.id
        )
        await progressionRepository.save(
            {
                ...base,
                portalFluid: 600,
                stats: { wins: 5, losses: 0, draws: 0, currentStreak: 5, bestStreak: 5 }
            },
            morty.body.id
        )

        const byWins = await agent.get('/api/leaderboard?sortBy=wins&limit=10')
        assert.equal(byWins.status, 200)
        assert.equal(byWins.body.length, 2)
        assert.equal(byWins.body[0].displayName, 'Rick C-137')
        assert.equal(byWins.body[0].rank, 1)
        assert.equal(byWins.body[0].winRate, 80)
        assert.equal(byWins.body[1].displayName, 'Evil Morty')
        assert.equal(byWins.body[1].rank, 2)
        assert.equal(byWins.body[1].winRate, 100)

        const byStreak = await agent.get('/api/leaderboard?sortBy=bestStreak&limit=1')
        assert.equal(byStreak.status, 200)
        assert.equal(byStreak.body.length, 1)
        assert.equal(byStreak.body[0].displayName, 'Evil Morty')

        const invalidSort = await agent.get('/api/leaderboard?sortBy=invalidField')
        assert.equal(invalidSort.status, 200)
        assert.equal(invalidSort.body[0].displayName, 'Rick C-137')
    })

    it('treats tampered or malformed session cookies as unauthenticated', async () => {
        const tampered = await agent
            .get('/api/auth/me')
            .set('Cookie', ['rm_session=invalid.token.signature'])
        assert.equal(tampered.status, 200)
        assert.equal(tampered.body, null)

        const shortPassword = await agent.post('/api/auth/register').send({
            email: 'short@citadel.io',
            password: '123',
            displayName: 'Short'
        })
        assert.equal(shortPassword.status, 400)

        const shortName = await agent.post('/api/auth/register').send({
            email: 'noname@citadel.io',
            password: 'password123',
            displayName: 'A'
        })
        assert.equal(shortName.status, 400)
    })
})
