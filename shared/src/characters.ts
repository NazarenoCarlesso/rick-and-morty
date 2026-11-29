export const MAX_CHARACTER_ID = 826

export interface CharacterLocationRef {
    name: string
    url?: string
}

export interface Character {
    id: number
    name: string
    image: string
    gender: string
    species: string
    status: string
}

export interface CharacterDetail extends Character {
    type: string
    location: CharacterLocationRef
    origin: CharacterLocationRef
}

export interface CharactersAdapter {
    getById(id: number | string): Promise<Character>
    getDetail(id: number | string): Promise<CharacterDetail>
}

export function isValidCharacterId(id: unknown): boolean {
    const parsed = Number(id)
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_CHARACTER_ID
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

    return {
        ...base,
        type: typeof data.type === 'string' ? data.type : '',
        location: { name: location.name || 'unknown', url: location.url },
        origin: { name: origin.name || 'unknown', url: origin.url }
    }
}
