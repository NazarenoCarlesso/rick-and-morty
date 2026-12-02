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
    async getProfile(): Promise<PlayerProfile> {
        return progressionRepository.get()
    },

    getOpponentPresets(): readonly OpponentPreset[] {
        return OPPONENT_PRESETS
    },

    async openPack(): Promise<OpenPackResult> {
        const current = await progressionRepository.get()
        const result = openPortalPack(current)
        await progressionRepository.save(result.profile)
        return result
    },

    async saveDeck(cardIds: readonly number[]): Promise<PlayerProfile> {
        const current = await progressionRepository.get()
        const cards = await getGameCardsByIds(cardIds)
        const updated = updateActiveDeck(current, cards)
        return progressionRepository.save(updated)
    },

    async recordMatchResult(
        winner: MatchWinner,
        endReason?: MatchEndReason
    ): Promise<MatchRewardResult> {
        const current = await progressionRepository.get()
        const result = applyMatchResult(current, winner, endReason)
        await progressionRepository.save(result.profile)
        return result
    }
}
