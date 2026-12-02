import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DIMENSIONS,
    DIMENSIONS_PER_MATCH,
    LAST_BREATH_BONUS,
    MAX_TURNS,
    STARTING_HP,
    applyMatchResult,
    chooseAiCard,
    createInitialProfile,
    createMatch,
    getActiveDimension,
    getDimensionBonus,
    getNextDimension,
    getTraitBonus,
    isDomainError,
    playTurn,
    surrenderMatch
} from '../../dist/index.js'
import { makeGameCard, makeValidDeck } from '../fixtures/gameFixtures.js'

describe('shared/battle', () => {
    it('creates a match with 20 HP each and 4 distinct dimensions', () => {
        const match = createMatch({
            id: 'match-1',
            playerDeck: makeValidDeck(1),
            opponentDeck: makeValidDeck(100, 'Alien', 'Gazorpazorp'),
            rng: () => 0
        })

        assert.equal(match.status, 'in_progress')
        assert.equal(match.currentTurn, 1)
        assert.equal(match.playerHp, STARTING_HP)
        assert.equal(match.opponentHp, STARTING_HP)
        assert.equal(match.dimensions.length, DIMENSIONS_PER_MATCH)
        assert.equal(new Set(match.dimensions.map((d) => d.id)).size, DIMENSIONS_PER_MATCH)
        assert.equal(getActiveDimension(match).id, match.dimensions[0].id)
        assert.equal(getNextDimension(match)?.id, match.dimensions[1].id)
    })

    it('rejects invalid player or opponent decks with DomainError', () => {
        assert.throws(
            () =>
                createMatch({
                    id: 'bad-1',
                    playerDeck: makeValidDeck(1).slice(0, 3),
                    opponentDeck: makeValidDeck(100)
                }),
            (err) => isDomainError(err) && err.code === 'INVALID_DECK'
        )

        assert.throws(
            () =>
                createMatch({
                    id: 'bad-2',
                    playerDeck: makeValidDeck(1),
                    opponentDeck: makeValidDeck(100).slice(0, 2)
                }),
            (err) => isDomainError(err) && err.code === 'INVALID_DECK'
        )
    })

    it('computes dimension bonuses for every dimension and chaos trait range', () => {
        const humanCommon = makeGameCard({ species: 'Human', rarity: 'common', trait: 'chaos' })
        const alienLegend = makeGameCard({ species: 'Alien', rarity: 'legendary', trait: 'steady' })

        const byId = Object.fromEntries(DIMENSIONS.map((d) => [d.id, d]))
        assert.equal(getDimensionBonus(humanCommon, byId.boost_humans), 2)
        assert.equal(getDimensionBonus(alienLegend, byId.boost_aliens), 2)
        assert.equal(getDimensionBonus(alienLegend, byId.boost_high_rarity), 2)
        assert.equal(getDimensionBonus(humanCommon, byId.boost_common), 3)
        assert.equal(getDimensionBonus(humanCommon, byId.boost_chaos), 2)
        assert.equal(getDimensionBonus(humanCommon, byId.invert_power), 0)

        assert.equal(getTraitBonus(humanCommon, () => 0), 0)
        assert.equal(getTraitBonus(humanCommon, () => 0.99), 3)
        assert.equal(getTraitBonus(alienLegend, () => 0.5), 1)
    })

    it('deals direct HP damage equal to power difference and ends on KO', () => {
        const strongDeck = makeValidDeck(1).map((c) => ({ ...c, basePower: 12 }))
        const weakDeck = makeValidDeck(100, 'Alien', 'Gazorpazorp').map((c) => ({ ...c, basePower: 2 }))

        let match = createMatch({
            id: 'match-ko',
            playerDeck: strongDeck,
            opponentDeck: weakDeck,
            rng: () => 0
        })

        for (const card of strongDeck) {
            if (match.status === 'finished') break
            match = playTurn(match, card.id, () => 0).match
        }

        assert.equal(match.status, 'finished')
        assert.equal(match.endReason, 'ko')
        assert.equal(match.opponentHp, 0)
        assert.equal(match.winner, 'player')
        assert.throws(
            () => playTurn(match, 8),
            (err) => isDomainError(err) && err.code === 'MATCH_FINISHED'
        )
    })

    it('ends by deck_exhausted with draw when identical decks clash for all 8 turns', () => {
        const identicalPlayer = makeValidDeck(1).map((c) => ({ ...c, basePower: 5, trait: 'steady' as const }))
        const identicalOpponent = makeValidDeck(100).map((c) => ({ ...c, basePower: 5, trait: 'steady' as const }))

        let match = createMatch({
            id: 'match-draw',
            playerDeck: identicalPlayer,
            opponentDeck: identicalOpponent,
            rng: () => 0
        })

        for (let i = 0; i < MAX_TURNS; i++) {
            const output = playTurn(match, identicalPlayer[i].id, () => 0)
            assert.equal(output.turnResult.winner, 'draw')
            assert.equal(output.turnResult.damage, 0)
            match = output.match
        }

        assert.equal(match.status, 'finished')
        assert.equal(match.endReason, 'deck_exhausted')
        assert.equal(match.playerHp, STARTING_HP)
        assert.equal(match.opponentHp, STARTING_HP)
        assert.equal(match.winner, 'draw')
        assert.equal(getNextDimension(match), null)
    })

    it('rejects replaying a used card or playing a card not in deck', () => {
        const match = createMatch({
            id: 'match-errors',
            playerDeck: makeValidDeck(1),
            opponentDeck: makeValidDeck(100),
            rng: () => 0
        })

        assert.throws(
            () => playTurn(match, 999, () => 0),
            (err) => isDomainError(err) && err.code === 'CARD_NOT_IN_DECK'
        )

        const { match: afterTurn1 } = playTurn(match, 1, () => 0)
        assert.throws(
            () => playTurn(afterTurn1, 1, () => 0),
            (err) => isDomainError(err) && err.code === 'CARD_ALREADY_PLAYED'
        )
    })

    it('rotates active dimension every 2 turns', () => {
        let match = createMatch({
            id: 'match-rot',
            playerDeck: makeValidDeck(1),
            opponentDeck: makeValidDeck(100),
            rng: () => 0
        })

        assert.equal(getActiveDimension(match).id, match.dimensions[0].id)
        match = playTurn(match, 1, () => 0).match
        assert.equal(getActiveDimension(match).id, match.dimensions[0].id)
        match = playTurn(match, 2, () => 0).match
        assert.equal(getActiveDimension(match).id, match.dimensions[1].id)
    })

    it('applies last_breath carry-over bonus after losing a turn', () => {
        const playerDeck = makeValidDeck(1)
        playerDeck[0] = makeGameCard({
            id: 1,
            species: 'Human',
            originName: 'Earth (C-137)',
            cost: 1,
            basePower: 1,
            rarity: 'common',
            status: 'Dead',
            trait: 'last_breath'
        })

        const match = createMatch({
            id: 'match-lb',
            playerDeck,
            opponentDeck: makeValidDeck(100, 'Alien', 'Gazorpazorp'),
            rng: () => 0
        })

        const { match: afterTurn1, turnResult } = playTurn(match, 1, () => 0)
        assert.equal(turnResult.winner, 'opponent')
        assert.equal(afterTurn1.playerCarryOverBonus, LAST_BREATH_BONUS)
    })

    it('AI picks lowest power card in inverted dimension, highest otherwise, and throws on empty hand', () => {
        const cards = [
            makeGameCard({ id: 1, basePower: 3, cost: 1, rarity: 'common' }),
            makeGameCard({ id: 2, basePower: 10, cost: 4, rarity: 'legendary' })
        ]
        const invertDim = DIMENSIONS.find((d) => d.id === 'invert_power')!
        const normalDim = DIMENSIONS.find((d) => d.id === 'boost_humans')!

        assert.equal(chooseAiCard(cards, invertDim, [], 0).id, 1)
        assert.equal(chooseAiCard(cards, normalDim, [], 0).id, 2)
        assert.throws(() => chooseAiCard([], normalDim, [], 0), /No available cards/)
    })

    it('surrenders an in-progress match with opponent as winner and awards 0 PF', () => {
        const match = createMatch({
            id: 'match-surrender',
            playerDeck: makeValidDeck(1),
            opponentDeck: makeValidDeck(100),
            rng: () => 0
        })

        const finished = surrenderMatch(match)
        assert.equal(finished.status, 'finished')
        assert.equal(finished.endReason, 'surrender')
        assert.equal(finished.winner, 'opponent')

        assert.throws(
            () => surrenderMatch(finished),
            (err) => isDomainError(err) && err.code === 'MATCH_FINISHED'
        )

        const profile = {
            ...createInitialProfile(),
            stats: { wins: 3, losses: 0, draws: 0, currentStreak: 3, bestStreak: 3 }
        }
        const { profile: updated, reward } = applyMatchResult(profile, 'opponent', 'surrender')
        assert.equal(reward.totalReward, 0)
        assert.equal(updated.portalFluid, profile.portalFluid)
        assert.equal(updated.stats.losses, 1)
        assert.equal(updated.stats.currentStreak, 0)
        assert.equal(updated.stats.bestStreak, 3)
    })
})
