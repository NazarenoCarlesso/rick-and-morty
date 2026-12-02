import {
    OPPONENT_PRESETS,
    createMatch as createDomainMatch,
    playTurn as playDomainTurn,
    surrenderMatch as surrenderDomainMatch,
    type BattleAdapter,
    type GameCard,
    type MatchState,
    type PlayTurnOutput,
    type ProgressionAdapter
} from '@rick-and-morty/shared'

export interface LocalBattleAdapterOptions {
    progression: ProgressionAdapter
    resolveCards: (cardIds: number[]) => Promise<GameCard[]>
}

export function createLocalBattleAdapter({
    progression,
    resolveCards
}: LocalBattleAdapterOptions): BattleAdapter {
    const matches = new Map<string, MatchState>()

    return {
        async createMatch(opponentPresetId?: string): Promise<MatchState> {
            const preset = opponentPresetId
                ? OPPONENT_PRESETS.find((p) => p.id === opponentPresetId)
                : OPPONENT_PRESETS[Math.floor(Math.random() * OPPONENT_PRESETS.length)]

            if (!preset) {
                throw new Error(`Opponent preset "${opponentPresetId}" not found`)
            }

            const profile = await progression.getProfile()
            const [playerDeck, opponentDeck] = await Promise.all([
                resolveCards(profile.activeDeckIds),
                resolveCards([...preset.cardIds])
            ])

            const id =
                typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                    ? crypto.randomUUID()
                    : `local-match-${Date.now()}`

            const match = createDomainMatch({
                id,
                playerDeck,
                opponentDeck,
                opponentName: preset.name
            })
            matches.set(match.id, match)
            return match
        },

        async playTurn(matchId: string, cardId: number): Promise<PlayTurnOutput> {
            const current = matches.get(matchId)
            if (!current) {
                throw new Error('Match not found')
            }

            const output = playDomainTurn(current, cardId)
            matches.set(matchId, output.match)

            if (output.match.status === 'finished' && output.match.winner) {
                await progression.recordMatchResult(output.match.winner)
            }

            return output
        },

        async surrenderMatch(matchId: string): Promise<MatchState> {
            const current = matches.get(matchId)
            if (!current) {
                throw new Error('Match not found')
            }

            const finished = surrenderDomainMatch(current)
            matches.set(matchId, finished)
            await progression.recordMatchResult('opponent', 'surrender')
            return finished
        }
    }
}
