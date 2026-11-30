import {
    deriveGameCard,
    toCharacter,
    toCharacterDetail,
    type Character,
    type CharacterDetail,
    type GameCard
} from '@rick-and-morty/shared'
import { env } from '../config/env.js'

export interface RawRickAndMortyCharacter {
    id: number
    name: string
    image: string
    gender: string
    species: string
    status: string
    type: string
    origin: { name: string; url: string }
    location: { name: string; url: string }
    episode?: string[]
}

const characterCache = new Map<number, RawRickAndMortyCharacter>()

export function clearCharacterCache(): void {
    characterCache.clear()
}

export function seedCharacterCache(items: readonly RawRickAndMortyCharacter[]): void {
    for (const item of items) {
        characterCache.set(item.id, item)
    }
}

export async function fetchCharactersPage(): Promise<unknown> {
    const url = new URL('/api/character', env.rickAndMortyApiUrl)
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Upstream API error: ${response.status}`)
    }
    return response.json()
}

export async function fetchRawCharacterById(id: number): Promise<RawRickAndMortyCharacter> {
    const cached = characterCache.get(id)
    if (cached) return cached

    const url = new URL(`/api/character/${id}`, env.rickAndMortyApiUrl)
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Upstream API error: ${response.status}`)
    }

    const data = (await response.json()) as RawRickAndMortyCharacter
    characterCache.set(id, data)
    return data
}

export async function fetchRawCharactersByIds(ids: readonly number[]): Promise<RawRickAndMortyCharacter[]> {
    const uniqueIds = [...new Set(ids)]
    const missingIds = uniqueIds.filter((id) => !characterCache.has(id))

    if (missingIds.length > 0) {
        const url = new URL(`/api/character/${missingIds.join(',')}`, env.rickAndMortyApiUrl)
        const response = await fetch(url)
        if (!response.ok) {
            throw new Error(`Upstream API error: ${response.status}`)
        }
        const payload = (await response.json()) as RawRickAndMortyCharacter | RawRickAndMortyCharacter[]
        const list = Array.isArray(payload) ? payload : [payload]
        for (const item of list) {
            characterCache.set(item.id, item)
        }
    }

    return ids.map((id) => {
        const found = characterCache.get(id)
        if (!found) {
            throw new Error(`Character ${id} not found`)
        }
        return found
    })
}

export async function getCharacterSummaryById(id: number): Promise<Character> {
    const raw = await fetchRawCharacterById(id)
    return toCharacter(raw)
}

export async function getCharacterDetailById(id: number): Promise<CharacterDetail> {
    const raw = await fetchRawCharacterById(id)
    return toCharacterDetail(raw)
}

export async function getGameCardsByIds(ids: readonly number[]): Promise<GameCard[]> {
    const rawList = await fetchRawCharactersByIds(ids)
    return rawList.map((raw) => {
        const detail = toCharacterDetail(raw)
        const episodeCount = Array.isArray(raw.episode) && raw.episode.length > 0 ? raw.episode.length : 1
        return deriveGameCard(detail, episodeCount)
    })
}
