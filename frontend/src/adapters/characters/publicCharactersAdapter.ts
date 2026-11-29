import {
    toCharacter,
    toCharacterDetail,
    type Character,
    type CharacterDetail,
    type CharactersAdapter
} from '@rick-and-morty/shared'
import type { HttpClient } from '../httpClient'

export function createPublicCharactersAdapter(httpClient: HttpClient): CharactersAdapter {
    return {
        async getById(id: number | string): Promise<Character> {
            const raw = await httpClient.get<unknown>(`/api/character/${id}`)
            return toCharacter(raw)
        },

        async getDetail(id: number | string): Promise<CharacterDetail> {
            const raw = await httpClient.get<unknown>(`/api/character/${id}`)
            return toCharacterDetail(raw)
        }
    }
}
