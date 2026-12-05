import type {
    BattleAdapter,
    CustomOpponentChallenge,
    MatchState,
    PlayTurnOutput
} from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpBattleAdapter(httpClient: HttpClient): BattleAdapter {
    return {
        async createMatch(opponent?: string | CustomOpponentChallenge): Promise<MatchState> {
            const body =
                opponent && typeof opponent === 'object'
                    ? {
                          opponentName: opponent.opponentName,
                          opponentDeckIds: opponent.opponentDeckIds
                      }
                    : opponent
                      ? { opponentPresetId: opponent }
                      : {}
            return httpClient.post<MatchState>('/api/battle/matches', body)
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
