import crypto from 'node:crypto'
import {
    OPPONENT_PRESETS,
    createMatch,
    playTurn,
    surrenderMatch,
    type MatchRewardBreakdown,
    type MatchState,
    type OpponentPreset,
    type TurnResult
} from '@rick-and-morty/shared'
import { battleRepository } from '../repositories/battle.repository.js'
import { getGameCardsByIds } from './characters.service.js'
import { progressionService } from './progression.service.js'

export interface PlayMatchTurnResponse {
    match: MatchState
    turnResult: TurnResult
    reward?: MatchRewardBreakdown
}

function resolveOpponentPreset(presetId?: string): OpponentPreset | undefined {
    if (!presetId) {
        const index = Math.floor(Math.random() * OPPONENT_PRESETS.length)
        return OPPONENT_PRESETS[index]
    }
    return OPPONENT_PRESETS.find((preset) => preset.id === presetId)
}

export const battleService = {
    async startMatch(opponentPresetId?: string, userId?: string): Promise<MatchState | null> {
        const preset = resolveOpponentPreset(opponentPresetId)
        if (!preset) return null

        const profile = await progressionService.getProfile(userId)
        const [playerDeck, opponentDeck] = await Promise.all([
            getGameCardsByIds(profile.activeDeckIds),
            getGameCardsByIds(preset.cardIds)
        ])

        const match = createMatch({
            id: crypto.randomUUID(),
            playerDeck,
            opponentDeck,
            opponentName: preset.name
        })

        return battleRepository.save(match, userId)
    },

    async getMatchById(id: string, userId?: string): Promise<MatchState | undefined> {
        return battleRepository.findById(id, userId)
    },

    async playMatchTurn(
        matchId: string,
        cardId: number,
        userId?: string
    ): Promise<PlayMatchTurnResponse | null> {
        const current = await battleRepository.findById(matchId, userId)
        if (!current) return null

        const { match, turnResult } = playTurn(current, cardId)
        await battleRepository.save(match, userId)

        let reward: MatchRewardBreakdown | undefined
        if (match.status === 'finished' && match.winner) {
            const rewardResult = await progressionService.recordMatchResult(
                match.winner,
                undefined,
                userId
            )
            reward = rewardResult.reward
        }

        return { match, turnResult, reward }
    },

    async surrenderMatch(matchId: string, userId?: string): Promise<MatchState | null> {
        const current = await battleRepository.findById(matchId, userId)
        if (!current) return null

        const finished = surrenderMatch(current)
        await battleRepository.save(finished, userId)
        await progressionService.recordMatchResult('opponent', 'surrender', userId)

        return finished
    }
}
