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
    episodeCount: number
}

export type CharacterSearchQuery =
    | { kind: 'empty' }
    | { kind: 'id'; id: number }
    | { kind: 'name'; name: string }

export interface CharactersAdapter {
    getById(id: number | string): Promise<Character>
    getDetail(id: number | string): Promise<CharacterDetail>
    search(query: string, limit?: number): Promise<Character[]>
}
