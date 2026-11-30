import { describe, expect, it, vi } from 'vitest'
import type { Favorite } from '@rick-and-morty/shared'
import type { HttpClient } from '../../../adapters/httpClient'
import { createHttpFavoritesAdapter } from '../../../adapters/favorites/httpFavoritesAdapter'
import { runFavoritesAdapterContract } from './favoritesAdapter.contract'

function createFakeHttpClient(): HttpClient {
    let items: Favorite[] = []
    const get = vi.fn(async (path: string) => {
        if (path === '/api/favorites') return [...items]
        throw new Error(`Unexpected GET ${path}`)
    })
    const post = vi.fn(async (path: string, body: unknown) => {
        if (path === '/api/favorites') {
            items.push(body as Favorite)
            return body
        }
        throw new Error(`Unexpected POST ${path}`)
    })
    const del = vi.fn(async (path: string) => {
        const match = path.match(/^\/api\/favorites\/(\d+)$/)
        if (match) {
            const id = Number(match[1])
            items = items.filter((item) => item.id !== id)
            return { id }
        }
        throw new Error(`Unexpected DELETE ${path}`)
    })

    return {
        get: get as unknown as HttpClient['get'],
        post: post as unknown as HttpClient['post'],
        put: vi.fn() as unknown as HttpClient['put'],
        delete: del as unknown as HttpClient['delete']
    }
}

runFavoritesAdapterContract('httpFavoritesAdapter', () =>
    createHttpFavoritesAdapter(createFakeHttpClient())
)

describe('httpFavoritesAdapter (HTTP endpoints)', () => {
    it('calls the expected REST endpoints', async () => {
        const httpClient = createFakeHttpClient()
        const adapter = createHttpFavoritesAdapter(httpClient)
        const rick: Favorite = { id: 1, name: 'Rick Sanchez', image: 'rick.png', species: 'Human', gender: 'Male', status: 'Alive' }

        await adapter.getAll()
        await adapter.add(rick)
        await adapter.remove(1)

        expect(httpClient.get).toHaveBeenCalledWith('/api/favorites')
        expect(httpClient.post).toHaveBeenCalledWith('/api/favorites', rick)
        expect(httpClient.delete).toHaveBeenCalledWith('/api/favorites/1')
    })
})
