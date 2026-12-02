import {
    deriveGameCard,
    normalizeSearchLimit,
    parseCharacterSearchQuery,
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

const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000
const SEARCH_CACHE_MAX_ENTRIES = 100

interface SearchCacheEntry {
    items: Character[]
    expiresAt: number
}

const characterCache = new Map<number, RawRickAndMortyCharacter>()
const searchCache = new Map<string, SearchCacheEntry>()

export function clearCharacterCache(): void {
    characterCache.clear()
    searchCache.clear()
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

function setSearchCacheEntry(key: string, items: Character[]): void {
    if (searchCache.size >= SEARCH_CACHE_MAX_ENTRIES) {
        const oldestKey = searchCache.keys().next().value
        if (oldestKey !== undefined) {
            searchCache.delete(oldestKey)
        }
    }
    searchCache.set(key, {
        items,
        expiresAt: Date.now() + SEARCH_CACHE_TTL_MS
    })
}

export async function searchCharacters(query: string, limit?: number): Promise<Character[]> {
    const parsed = parseCharacterSearchQuery(query)
    if (parsed.kind === 'empty') return []

    const maxItems = normalizeSearchLimit(limit)

    if (parsed.kind === 'id') {
        const character = await getCharacterSummaryById(parsed.id)
        return [character]
    }

    const cacheKey = parsed.name.toLowerCase()
    const cached = searchCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) {
        return cached.items.slice(0, maxItems)
    }

    const url = new URL('/api/character', env.rickAndMortyApiUrl)
    url.searchParams.set('name', parsed.name)

    const response = await fetch(url)
    if (response.status === 404) {
        setSearchCacheEntry(cacheKey, [])
        return []
    }
    if (!response.ok) {
        throw new Error(`Upstream API error: ${response.status}`)
    }

    const payload = (await response.json()) as { results?: RawRickAndMortyCharacter[] }
    const rawResults = Array.isArray(payload.results) ? payload.results : []
    for (const item of rawResults) {
        characterCache.set(item.id, item)
    }

    const mapped = rawResults.map((item) => toCharacter(item))
    setSearchCacheEntry(cacheKey, mapped)
    return mapped.slice(0, maxItems)
}
