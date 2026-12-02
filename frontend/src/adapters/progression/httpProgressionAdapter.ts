import {
    calculateMatchReward,
    type MatchEndReason,
    type MatchRewardResult,
    type MatchWinner,
    type OpenPackResult,
    type PlayerProfile,
    type ProgressionAdapter
} from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpProgressionAdapter(httpClient: HttpClient): ProgressionAdapter {
    return {
        async getProfile(): Promise<PlayerProfile> {
            return httpClient.get<PlayerProfile>('/api/progression/profile')
        },

        async openPack(): Promise<OpenPackResult> {
            return httpClient.post<OpenPackResult>('/api/progression/packs/open')
        },

        async saveDeck(cardIds: number[]): Promise<PlayerProfile> {
            return httpClient.put<PlayerProfile>('/api/progression/deck', { cardIds })
        },

        async recordMatchResult(
            winner: MatchWinner,
            endReason?: MatchEndReason
        ): Promise<MatchRewardResult> {
            // In API mode, battle turns and surrenders update progression on the server;
            // this fetches the updated profile so the contract remains consistent.
            const profile = await httpClient.get<PlayerProfile>('/api/progression/profile')
            return {
                profile,
                reward: calculateMatchReward(winner, 0, endReason)
            }
        }
    }
}
