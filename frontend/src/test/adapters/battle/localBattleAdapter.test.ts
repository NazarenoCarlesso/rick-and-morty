import { describe, expect, it } from 'vitest'
import {
    STARTING_HP,
    STARTER_DECK_IDS,
    deriveGameCard,
    type GameCard
} from '@rick-and-morty/shared'
import { createLocalProgressionAdapter } from '../../../adapters/progression/localProgressionAdapter'
import { createLocalBattleAdapter } from '../../../adapters/battle/localBattleAdapter'

async function resolveTestCards(ids: number[]): Promise<GameCard[]> {
    return ids.map((id) =>
        deriveGameCard(
            {
                id,
                name: `Card ${id}`,
                image: `card-${id}.png`,
                gender: 'Male',
                species: 'Human',
                status: 'Alive'
            },
            1
        )
    )
}

describe('localBattleAdapter', () => {
    it('creates a 20 HP match against a preset and resolves turns locally', async () => {
        const progression = createLocalProgressionAdapter({
            storage: null,
            resolveCards: resolveTestCards
        })
        const battle = createLocalBattleAdapter({
            progression,
            resolveCards: resolveTestCards
        })

        const match = await battle.createMatch('smith-family')
        expect(match.opponentName).toBe('Smith Family')
        expect(match.playerHp).toBe(STARTING_HP)
        expect(match.opponentHp).toBe(STARTING_HP)

        const { match: afterTurn1, turnResult } = await battle.playTurn(
            match.id,
            STARTER_DECK_IDS[0]
        )
        expect(turnResult.turn).toBe(1)
        expect(afterTurn1.playerUsedCardIds).toContain(STARTER_DECK_IDS[0])
    })
})
