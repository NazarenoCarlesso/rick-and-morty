import { describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../../../adapters/httpClient'
import { createHttpBattleAdapter } from '../../../adapters/battle/httpBattleAdapter'

describe('httpBattleAdapter', () => {
    it('calls the expected battle REST endpoints', async () => {
        const httpClient: HttpClient = {
            get: vi.fn() as unknown as HttpClient['get'],
            post: vi.fn(async () => ({})) as unknown as HttpClient['post'],
            put: vi.fn() as unknown as HttpClient['put'],
            delete: vi.fn() as unknown as HttpClient['delete']
        }

        const adapter = createHttpBattleAdapter(httpClient)
        await adapter.createMatch('smith-family')
        await adapter.playTurn('match-1', 1)
        await adapter.surrenderMatch('match-1')

        expect(httpClient.post).toHaveBeenCalledWith('/api/battle/matches', {
            opponentPresetId: 'smith-family'
        })
        expect(httpClient.post).toHaveBeenCalledWith('/api/battle/matches/match-1/turn', {
            cardId: 1
        })
        expect(httpClient.post).toHaveBeenCalledWith('/api/battle/matches/match-1/surrender')
    })
})
