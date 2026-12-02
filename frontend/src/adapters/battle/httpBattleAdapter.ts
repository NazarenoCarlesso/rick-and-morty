import type { BattleAdapter, MatchState, PlayTurnOutput } from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpBattleAdapter(httpClient: HttpClient): BattleAdapter {
    return {
        async createMatch(opponentPresetId?: string): Promise<MatchState> {
            return httpClient.post<MatchState>(
                '/api/battle/matches',
                opponentPresetId ? { opponentPresetId } : {}
            )
        },

        async playTurn(matchId: string, cardId: number): Promise<PlayTurnOutput> {
            return httpClient.post<PlayTurnOutput>(`/api/battle/matches/${matchId}/turn`, {
                cardId
            })
        },

        async surrenderMatch(matchId: string): Promise<MatchState> {
            return httpClient.post<MatchState>(`/api/battle/matches/${matchId}/surrender`)
        }
    }
}
