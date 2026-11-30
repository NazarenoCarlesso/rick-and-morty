import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DUPLICATE_CARD_REFUND,
    INITIAL_PORTAL_FLUID,
    MATCH_REWARD_DRAW,
    MATCH_REWARD_LOSS,
    MATCH_REWARD_WIN,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    STARTER_DECK_IDS,
    STREAK_BONUS_REWARD,
    applyMatchResult,
    createInitialProfile,
    isDomainError,
    openPortalPack,
    updateActiveDeck
} from '../../dist/index.js'
import { makeGameCard, makeValidDeck } from '../fixtures/gameFixtures.js'

describe('shared/progression', () => {
    it('creates an initial profile with starter deck and 100 Portal Fluid', () => {
        const profile = createInitialProfile()
        assert.equal(profile.portalFluid, INITIAL_PORTAL_FLUID)
        assert.deepEqual(profile.ownedCardIds, [...STARTER_DECK_IDS])
        assert.deepEqual(profile.activeDeckIds, [...STARTER_DECK_IDS])
        assert.equal(profile.stats.wins, 0)
    })

    it('applies match rewards and streak bonus at 3+ consecutive wins', () => {
        let profile = createInitialProfile()

        const r1 = applyMatchResult(profile, 'player')
        assert.equal(r1.reward.totalReward, MATCH_REWARD_WIN)
        profile = r1.profile

        const r2 = applyMatchResult(profile, 'player')
        assert.equal(r2.reward.streakBonus, 0)
        profile = r2.profile

        const r3 = applyMatchResult(profile, 'player')
        assert.equal(r3.reward.streakBonus, STREAK_BONUS_REWARD)
        assert.equal(r3.reward.totalReward, MATCH_REWARD_WIN + STREAK_BONUS_REWARD)
        assert.equal(r3.profile.stats.bestStreak, 3)

        const drawRes = applyMatchResult(r3.profile, 'draw')
        assert.equal(drawRes.reward.totalReward, MATCH_REWARD_DRAW)
        assert.equal(drawRes.profile.stats.currentStreak, 0)

        const lossRes = applyMatchResult(drawRes.profile, 'opponent')
        assert.equal(lossRes.reward.totalReward, MATCH_REWARD_LOSS)
    })

    it('opens a 5-card Portal Pack, refunds duplicates, and blocks when broke', () => {
        const profile = createInitialProfile()
        const result = openPortalPack(profile, () => 0)

        assert.equal(result.pulledCardIds.length, PORTAL_PACK_SIZE)
        assert.equal(new Set(result.pulledCardIds).size, PORTAL_PACK_SIZE)
        assert.equal(
            result.duplicateRefund,
            result.duplicateCardIds.length * DUPLICATE_CARD_REFUND
        )
        assert.ok(result.duplicateRefund < PORTAL_PACK_COST)
        assert.equal(
            result.profile.portalFluid,
            profile.portalFluid - PORTAL_PACK_COST + result.duplicateRefund
        )

        assert.throws(
            () => openPortalPack(result.profile, () => 0),
            (err) => isDomainError(err) && err.code === 'INSUFFICIENT_PORTAL_FLUID'
        )
    })

    it('gives 0 duplicate refund when all 5 pulled cards are brand new', () => {
        const emptyCollectionProfile = {
            ...createInitialProfile(),
            ownedCardIds: []
        }
        const result = openPortalPack(emptyCollectionProfile, () => 0.5)
        assert.equal(result.newCardIds.length, PORTAL_PACK_SIZE)
        assert.equal(result.duplicateCardIds.length, 0)
        assert.equal(result.duplicateRefund, 0)
        assert.equal(result.profile.portalFluid, 0)
    })

    it('updates active deck only when valid and owned by the player', () => {
        const profile = createInitialProfile()
        const ownedDeck = STARTER_DECK_IDS.map((id, idx) =>
            makeGameCard({ id, cost: idx < 4 ? 2 : 1 })
        )
        const updated = updateActiveDeck(profile, ownedDeck)
        assert.deepEqual(updated.activeDeckIds, [...STARTER_DECK_IDS])

        assert.throws(
            () => updateActiveDeck(profile, ownedDeck.slice(0, 3)),
            (err) => isDomainError(err) && err.code === 'INVALID_DECK'
        )

        const unownedDeck = makeValidDeck(500)
        assert.throws(
            () => updateActiveDeck(profile, unownedDeck),
            (err) => isDomainError(err) && err.code === 'DECK_OWNERSHIP_ERROR'
        )
    })
})
