import {
    OPPONENT_PRESETS,
    applyMatchResult,
    openPortalPack,
    updateActiveDeck,
    type MatchRewardResult,
    type MatchWinner,
    type OpenPackResult,
    type OpponentPreset,
    type PlayerProfile
} from '@rick-and-morty/shared'
import { progressionRepository } from '../repositories/progression.repository.js'
import { getGameCardsByIds } from './characters.service.js'

export const progressionService = {
    getProfile(): PlayerProfile {
        return progressionRepository.get()
    },

    getOpponentPresets(): readonly OpponentPreset[] {
        return OPPONENT_PRESETS
    },

    openPack(): OpenPackResult {
        const current = progressionRepository.get()
        const result = openPortalPack(current)
        progressionRepository.save(result.profile)
        return result
    },

    async saveDeck(cardIds: readonly number[]): Promise<PlayerProfile> {
        const current = progressionRepository.get()
        const cards = await getGameCardsByIds(cardIds)
        const updated = updateActiveDeck(current, cards)
        return progressionRepository.save(updated)
    },

    recordMatchResult(winner: MatchWinner): MatchRewardResult {
        const current = progressionRepository.get()
        const result = applyMatchResult(current, winner)
        progressionRepository.save(result.profile)
        return result
    }
}
