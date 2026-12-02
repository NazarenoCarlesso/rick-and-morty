import {
    normalizeSearchLimit,
    parseCharacterSearchQuery,
    toCharacter,
    toCharacterDetail,
    type Character,
    type CharacterDetail,
    type CharactersAdapter
} from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createHttpCharactersAdapter(httpClient: HttpClient): CharactersAdapter {
    return {
        async getById(id: number | string): Promise<Character> {
            const raw = await httpClient.get<unknown>(`/api/character/${id}`)
            return toCharacter(raw)
        },

        async getDetail(id: number | string): Promise<CharacterDetail> {
            const raw = await httpClient.get<unknown>(`/api/detail/${id}`)
            return toCharacterDetail(raw)
        },

        async search(query: string, limit?: number): Promise<Character[]> {
            const parsed = parseCharacterSearchQuery(query)
            if (parsed.kind === 'empty') return []

            const params = new URLSearchParams({
                q: parsed.kind === 'id' ? String(parsed.id) : parsed.name,
                limit: String(normalizeSearchLimit(limit))
            })
            const rawList = await httpClient.get<unknown[]>(`/api/characters/search?${params.toString()}`)
            return Array.isArray(rawList) ? rawList.map((item) => toCharacter(item)) : []
        }
    }
}
