import {
    OPPONENT_PRESETS,
    createMatch as createDomainMatch,
    playTurn as playDomainTurn,
    surrenderMatch as surrenderDomainMatch,
    type BattleAdapter,
    type CustomOpponentChallenge,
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
        async createMatch(opponent?: string | CustomOpponentChallenge): Promise<MatchState> {
            let opponentName: string
            let opponentCardIds: number[]

            if (opponent && typeof opponent === 'object') {
                opponentName = opponent.opponentName.trim() || 'Multiverse Rival'
                opponentCardIds = [...opponent.opponentDeckIds]
            } else {
                const preset = opponent
                    ? OPPONENT_PRESETS.find((p) => p.id === opponent)
                    : OPPONENT_PRESETS[Math.floor(Math.random() * OPPONENT_PRESETS.length)]

                if (!preset) {
                    throw new Error(`Opponent preset "${opponent}" not found`)
                }
                opponentName = preset.name
                opponentCardIds = [...preset.cardIds]
            }

            const profile = await progression.getProfile()
            const [playerDeck, opponentDeck] = await Promise.all([
                resolveCards(profile.activeDeckIds),
                resolveCards(opponentCardIds)
            ])

            const id =
                typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                    ? crypto.randomUUID()
                    : `local-match-${Date.now()}`

            const match = createDomainMatch({
                id,
                playerDeck,
                opponentDeck,
                opponentName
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
