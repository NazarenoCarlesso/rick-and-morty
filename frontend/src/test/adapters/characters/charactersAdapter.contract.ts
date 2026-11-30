import { describe, expect, it } from 'vitest'
import type { CharactersAdapter } from '@rick-and-morty/shared'

export function runCharactersAdapterContract(
    adapterName: string,
    createAdapter: () => CharactersAdapter
): void {
    describe(`${adapterName} (characters adapter contract)`, () => {
        it('exposes getById and getDetail methods', () => {
            const adapter = createAdapter()
            expect(typeof adapter.getById).toBe('function')
            expect(typeof adapter.getDetail).toBe('function')
        })

        it('returns a normalized Character from getById', async () => {
            const adapter = createAdapter()
            const character = await adapter.getById(1)
            expect(character).toEqual({
                id: 1,
                name: 'Rick Sanchez',
                image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
                gender: 'Male',
                species: 'Human',
                status: 'Alive'
            })
        })

        it('returns a normalized CharacterDetail from getDetail', async () => {
            const adapter = createAdapter()
            const detail = await adapter.getDetail(1)
            expect(detail.id).toBe(1)
            expect(detail.origin.name).toBe('Earth (C-137)')
            expect(detail.location.name).toBe('Citadel of Ricks')
        })
    })
}
