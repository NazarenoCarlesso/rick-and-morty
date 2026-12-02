import {
    normalizeSearchLimit,
    parseCharacterSearchQuery,
    toCharacter,
    toCharacterDetail,
    type Character,
    type CharacterDetail,
    type CharactersAdapter
} from '@rick-and-morty/shared'
import { HttpError, type HttpClient } from '../httpClient'

function isNotFoundError(error: unknown): boolean {
    if (error instanceof HttpError && error.status === 404) return true
    if (error instanceof Error) {
        return /nothing here|404/i.test(error.message)
    }
    return false
}

export function createPublicCharactersAdapter(httpClient: HttpClient): CharactersAdapter {
    return {
        async getById(id: number | string): Promise<Character> {
            const raw = await httpClient.get<unknown>(`/api/character/${id}`)
            return toCharacter(raw)
        },

        async getDetail(id: number | string): Promise<CharacterDetail> {
            const raw = await httpClient.get<unknown>(`/api/character/${id}`)
            return toCharacterDetail(raw)
        },

        async search(query: string, limit?: number): Promise<Character[]> {
            const parsed = parseCharacterSearchQuery(query)
            if (parsed.kind === 'empty') return []

            const maxItems = normalizeSearchLimit(limit)

            if (parsed.kind === 'id') {
                try {
                    const raw = await httpClient.get<unknown>(`/api/character/${parsed.id}`)
                    return [toCharacter(raw)]
                } catch (error) {
                    if (isNotFoundError(error)) return []
                    throw error
                }
            }

            try {
                const params = new URLSearchParams({ name: parsed.name })
                const payload = await httpClient.get<{ results?: unknown[] }>(
                    `/api/character/?${params.toString()}`
                )
                const results = Array.isArray(payload?.results) ? payload.results : []
                return results.slice(0, maxItems).map((item) => toCharacter(item))
            } catch (error) {
                if (isNotFoundError(error)) return []
                throw error
            }
        }
    }
}
