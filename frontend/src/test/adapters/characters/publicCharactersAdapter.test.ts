import { describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../../../adapters/httpClient'
import { createPublicCharactersAdapter } from '../../../adapters/characters/publicCharactersAdapter'
import { runCharactersAdapterContract } from './charactersAdapter.contract'

const rawRick = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    gender: 'Male',
    species: 'Human',
    status: 'Alive',
    type: '',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' }
}

function createFakeHttpClient(): HttpClient {
    const get = vi.fn(async () => rawRick)
    return {
        get: get as unknown as HttpClient['get'],
        post: vi.fn() as unknown as HttpClient['post'],
        put: vi.fn() as unknown as HttpClient['put'],
        delete: vi.fn() as unknown as HttpClient['delete']
    }
}

runCharactersAdapterContract('publicCharactersAdapter', () =>
    createPublicCharactersAdapter(createFakeHttpClient())
)

describe('publicCharactersAdapter (Rick and Morty API endpoints)', () => {
    it('calls /api/character/:id for both getById and getDetail', async () => {
        const httpClient = createFakeHttpClient()
        const adapter = createPublicCharactersAdapter(httpClient)

        await adapter.getById(1)
        await adapter.getDetail(1)

        expect(httpClient.get).toHaveBeenNthCalledWith(1, '/api/character/1')
        expect(httpClient.get).toHaveBeenNthCalledWith(2, '/api/character/1')
    })
})
