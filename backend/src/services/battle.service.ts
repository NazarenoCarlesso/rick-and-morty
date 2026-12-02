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
    async startMatch(opponentPresetId?: string): Promise<MatchState | null> {
        const preset = resolveOpponentPreset(opponentPresetId)
        if (!preset) return null

        const profile = await progressionService.getProfile()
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

        return battleRepository.save(match)
    },

    async getMatchById(id: string): Promise<MatchState | undefined> {
        return battleRepository.findById(id)
    },

    async playMatchTurn(matchId: string, cardId: number): Promise<PlayMatchTurnResponse | null> {
        const current = await battleRepository.findById(matchId)
        if (!current) return null

        const { match, turnResult } = playTurn(current, cardId)
        await battleRepository.save(match)

        let reward: MatchRewardBreakdown | undefined
        if (match.status === 'finished' && match.winner) {
            const rewardResult = await progressionService.recordMatchResult(match.winner)
            reward = rewardResult.reward
        }

        return { match, turnResult, reward }
    },

    async surrenderMatch(matchId: string): Promise<MatchState | null> {
        const current = await battleRepository.findById(matchId)
        if (!current) return null

        const finished = surrenderMatch(current)
        await battleRepository.save(finished)
        await progressionService.recordMatchResult('opponent', 'surrender')

        return finished
    }
}
