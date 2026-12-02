import { describe, expect, it } from 'vitest'
import {
    createMatch,
    deriveGameCard,
    playTurn,
    surrenderMatch,
    type GameCard
} from '@rick-and-morty/shared'
import reducer, {
    playBattleTurn,
    resetBattle,
    startBattleMatch,
    surrenderBattleMatch
} from '@/redux/slices/battleSlice'

function makeDeck(startId: number): GameCard[] {
    return Array.from({ length: 8 }, (_, idx) =>
        deriveGameCard(
            {
                id: startId + idx,
                name: `Card ${startId + idx}`,
                image: `card-${startId + idx}.png`,
                species: 'Human',
                gender: 'Male',
                status: 'Alive'
            },
            idx + 1
        )
    )
}

const sampleMatch = createMatch({
    id: 'match-1',
    playerDeck: makeDeck(1),
    opponentName: 'Citadel of Ricks',
    opponentDeck: makeDeck(101)
})

describe('battleSlice', () => {
    it('starts a match and clears previous turn results', () => {
        let state = reducer(undefined, startBattleMatch.pending('req-1', 'citadel'))
        expect(state.status).toBe('loading')

        state = reducer(state, startBattleMatch.fulfilled(sampleMatch, 'req-1', 'citadel'))
        expect(state.status).toBe('succeeded')
        expect(state.match).toEqual(sampleMatch)
        expect(state.lastTurnResult).toBeNull()
    })

    it('applies a played turn and resets cleanly', () => {
        const turnOutput = playTurn(sampleMatch, sampleMatch.playerDeck[0].id, () => 0.5)
        let state = reducer(
            undefined,
            playBattleTurn.fulfilled(turnOutput, 'req-2', {
                matchId: sampleMatch.id,
                cardId: sampleMatch.playerDeck[0].id
            })
        )
        expect(state.status).toBe('succeeded')
        expect(state.match).toEqual(turnOutput.match)
        expect(state.lastTurnResult).toEqual(turnOutput.turnResult)

        state = reducer(state, resetBattle())
        expect(state.match).toBeNull()
        expect(state.lastTurnResult).toBeNull()
        expect(state.status).toBe('idle')
    })

    it('handles surrender and records thunk rejection errors', () => {
        const surrendered = surrenderMatch(sampleMatch)
        let state = reducer(
            undefined,
            surrenderBattleMatch.fulfilled(surrendered, 'req-3', sampleMatch.id)
        )
        expect(state.match?.status).toBe('finished')
        expect(state.match?.endReason).toBe('surrender')

        state = reducer(
            state,
            playBattleTurn.rejected(new Error('Invalid card'), 'req-4', {
                matchId: sampleMatch.id,
                cardId: 999
            })
        )
        expect(state.status).toBe('failed')
        expect(state.error).toBe('Invalid card')
    })
})
