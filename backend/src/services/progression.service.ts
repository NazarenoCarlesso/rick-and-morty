import {
    OPPONENT_PRESETS,
    applyMatchResult,
    openPortalPack,
    updateActiveDeck,
    type MatchEndReason,
    type MatchRewardResult,
    type MatchWinner,
    type OpenPackResult,
    type OpponentPreset,
    type PlayerProfile
} from '@rick-and-morty/shared'
import { progressionRepository } from '../repositories/progression.repository.js'
import { getGameCardsByIds } from './characters.service.js'

export const progressionService = {
    async getProfile(userId?: string): Promise<PlayerProfile> {
        return progressionRepository.get(userId)
    },

    getOpponentPresets(): readonly OpponentPreset[] {
        return OPPONENT_PRESETS
    },

    async openPack(userId?: string): Promise<OpenPackResult> {
        const current = await progressionRepository.get(userId)
        const result = openPortalPack(current)
        await progressionRepository.save(result.profile, userId)
        return result
    },

    async saveDeck(cardIds: readonly number[], userId?: string): Promise<PlayerProfile> {
        const current = await progressionRepository.get(userId)
        const cards = await getGameCardsByIds(cardIds)
        const updated = updateActiveDeck(current, cards)
        return progressionRepository.save(updated, userId)
    },

    async recordMatchResult(
        winner: MatchWinner,
        endReason?: MatchEndReason,
        userId?: string
    ): Promise<MatchRewardResult> {
        const current = await progressionRepository.get(userId)
        const result = applyMatchResult(current, winner, endReason)
        await progressionRepository.save(result.profile, userId)
        return result
    }
}
