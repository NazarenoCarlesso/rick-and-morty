import type { MatchState } from '@rick-and-morty/shared'

const matches = new Map<string, MatchState>()

export const battleRepository = {
    findById(id: string): MatchState | undefined {
        return matches.get(id)
    },

    save(match: MatchState): MatchState {
        matches.set(match.id, match)
        return match
    },

    reset(): void {
        matches.clear()
    }
}
