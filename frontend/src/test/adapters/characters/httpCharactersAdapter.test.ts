import { describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../../../adapters/httpClient'
import { createHttpCharactersAdapter } from '../../../adapters/characters/httpCharactersAdapter'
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

runCharactersAdapterContract('httpCharactersAdapter', () =>
    createHttpCharactersAdapter(createFakeHttpClient())
)

describe('httpCharactersAdapter (Express endpoints)', () => {
    it('calls /api/character/:id and /api/detail/:id', async () => {
        const httpClient = createFakeHttpClient()
        const adapter = createHttpCharactersAdapter(httpClient)

        await adapter.getById(1)
        await adapter.getDetail(1)

        expect(httpClient.get).toHaveBeenCalledWith('/api/character/1')
        expect(httpClient.get).toHaveBeenCalledWith('/api/detail/1')
    })
})
