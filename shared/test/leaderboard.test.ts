import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
    DEFAULT_LEADERBOARD_LIMIT,
    MAX_LEADERBOARD_LIMIT,
    computeWinRate,
    isValidLeaderboardSortBy,
    normalizeLeaderboardLimit
} from '../src/index.js'

describe('shared/leaderboard', () => {
    it('computes rounded win rate percentage and returns 0 when no matches played', () => {
        assert.equal(computeWinRate(0, 0, 0), 0)
        assert.equal(computeWinRate(3, 1, 0), 75)
        assert.equal(computeWinRate(2, 1, 0), 67)
    })

    it('validates allowed sort fields', () => {
        assert.equal(isValidLeaderboardSortBy('wins'), true)
        assert.equal(isValidLeaderboardSortBy('bestStreak'), true)
        assert.equal(isValidLeaderboardSortBy('portalFluid'), true)
        assert.equal(isValidLeaderboardSortBy('winRate'), true)
        assert.equal(isValidLeaderboardSortBy('invalid'), false)
        assert.equal(isValidLeaderboardSortBy(undefined), false)
    })

    it('normalizes and clamps leaderboard limit', () => {
        assert.equal(normalizeLeaderboardLimit(), DEFAULT_LEADERBOARD_LIMIT)
        assert.equal(normalizeLeaderboardLimit(0), 1)
        assert.equal(normalizeLeaderboardLimit(100), MAX_LEADERBOARD_LIMIT)
        assert.equal(normalizeLeaderboardLimit(10.8), 10)
    })
})
