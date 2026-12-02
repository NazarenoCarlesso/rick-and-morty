import {
    DEFAULT_SEARCH_LIMIT,
    MAX_CHARACTER_ID,
    MAX_SEARCH_LIMIT,
    MIN_SEARCH_QUERY_LENGTH
} from './constants.js'
import type {
    Character,
    CharacterDetail,
    CharacterLocationRef,
    CharacterSearchQuery
} from './types.js'

export function isValidCharacterId(id: unknown): boolean {
    const parsed = Number(id)
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_CHARACTER_ID
}

export function parseCharacterSearchQuery(input: string): CharacterSearchQuery {
    const trimmed = input.trim()
    if (!trimmed) return { kind: 'empty' }

    if (/^\d+$/.test(trimmed)) {
        const id = Number(trimmed)
        return isValidCharacterId(id) ? { kind: 'id', id } : { kind: 'empty' }
    }

    if (trimmed.length < MIN_SEARCH_QUERY_LENGTH) {
        return { kind: 'empty' }
    }

    return { kind: 'name', name: trimmed }
}

export function normalizeSearchLimit(limit?: number): number {
    if (typeof limit !== 'number' || !Number.isFinite(limit)) {
        return DEFAULT_SEARCH_LIMIT
    }
    return Math.min(MAX_SEARCH_LIMIT, Math.max(1, Math.floor(limit)))
}

export function toCharacter(raw: unknown): Character {
    if (!raw || typeof raw !== 'object') {
        throw new Error('Invalid character payload')
    }
    const data = raw as Record<string, unknown>
    const id = Number(data.id)
    if (!Number.isInteger(id) || id < 1) {
        throw new Error('Character payload requires a valid id')
    }

    return {
        id,
        name: typeof data.name === 'string' ? data.name : '',
        image: typeof data.image === 'string' ? data.image : '',
        gender: typeof data.gender === 'string' && data.gender ? data.gender : 'unknown',
        species: typeof data.species === 'string' && data.species ? data.species : 'unknown',
        status: typeof data.status === 'string' && data.status ? data.status : 'unknown'
    }
}

export function toCharacterDetail(raw: unknown): CharacterDetail {
    const base = toCharacter(raw)
    const data = raw as Record<string, unknown>
    const location = (data.location && typeof data.location === 'object'
        ? data.location
        : { name: 'unknown' }) as CharacterLocationRef
    const origin = (data.origin && typeof data.origin === 'object'
        ? data.origin
        : { name: 'unknown' }) as CharacterLocationRef

    const episodeCount = Array.isArray(data.episode) && data.episode.length > 0
        ? data.episode.length
        : typeof data.episodeCount === 'number' && data.episodeCount >= 1
            ? Math.floor(data.episodeCount)
            : 1

    return {
        ...base,
        type: typeof data.type === 'string' ? data.type : '',
        location: { name: location.name || 'unknown', url: location.url },
        origin: { name: origin.name || 'unknown', url: origin.url },
        episodeCount
    }
}
