import {
    deriveGameCard,
    type CharacterDetail,
    type GameCard
} from '../../dist/index.js'

export function makeCharacter(overrides: Partial<CharacterDetail> = {}): CharacterDetail {
    return {
        id: 1,
        name: 'Rick Sanchez',
        image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        gender: 'Male',
        species: 'Human',
        status: 'Alive',
        type: '',
        origin: { name: 'Earth (C-137)' },
        location: { name: 'Citadel of Ricks' },
        episodeCount: 51,
        ...overrides
    }
}

export function makeGameCard(
    overrides: Partial<GameCard> = {},
    episodeCount = 1
): GameCard {
    const base = deriveGameCard(
        makeCharacter({
            id: overrides.id ?? 1,
            name: overrides.name ?? 'Test Character',
            species: overrides.species ?? 'Human',
            status: overrides.status ?? 'Alive',
            origin: { name: overrides.originName ?? 'Earth (C-137)' }
        }),
        overrides.episodeCount ?? episodeCount
    )
    return { ...base, ...overrides }
}

export function makeValidDeck(
    startId = 1,
    species = 'Human',
    originName = 'Earth (C-137)'
): GameCard[] {
    // 8 cards, total cost = 1+1+2+2+3+3+4+2 = 18 <= 20
    const specs: Array<{ cost: number; basePower: number; rarity: GameCard['rarity'] }> = [
        { cost: 1, basePower: 3, rarity: 'common' },
        { cost: 1, basePower: 4, rarity: 'common' },
        { cost: 2, basePower: 5, rarity: 'rare' },
        { cost: 2, basePower: 6, rarity: 'rare' },
        { cost: 3, basePower: 7, rarity: 'epic' },
        { cost: 3, basePower: 8, rarity: 'epic' },
        { cost: 4, basePower: 9, rarity: 'legendary' },
        { cost: 2, basePower: 5, rarity: 'rare' }
    ]

    return specs.map((spec, idx) =>
        makeGameCard({
            id: startId + idx,
            name: `Card ${startId + idx}`,
            species,
            originName,
            ...spec
        })
    )
}
