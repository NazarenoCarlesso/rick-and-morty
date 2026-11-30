import { describe, expect, it } from 'vitest'
import type { Favorite, FavoritesAdapter } from '@rick-and-morty/shared'

const rick: Favorite = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    species: 'Human',
    gender: 'Male',
    status: 'Alive'
}

const birdperson: Favorite = {
    id: 47,
    name: 'Birdperson',
    image: 'https://rickandmortyapi.com/api/character/avatar/47.jpeg',
    species: 'Alien',
    gender: 'Male',
    status: 'Dead'
}

export function runFavoritesAdapterContract(
    adapterName: string,
    createAdapter: () => FavoritesAdapter
): void {
    describe(`${adapterName} (favorites adapter contract)`, () => {
        it('exposes getAll, add, and remove methods', () => {
            const adapter = createAdapter()
            expect(typeof adapter.getAll).toBe('function')
            expect(typeof adapter.add).toBe('function')
            expect(typeof adapter.remove).toBe('function')
        })

        it('starts empty, adds favorites, and returns them from getAll', async () => {
            const adapter = createAdapter()

            expect(await adapter.getAll()).toEqual([])

            const addedRick = await adapter.add(rick)
            expect(addedRick).toEqual(rick)

            const addedBird = await adapter.add(birdperson)
            expect(addedBird).toEqual(birdperson)

            expect(await adapter.getAll()).toEqual([rick, birdperson])
        })

        it('removes a favorite by id and returns the numeric id', async () => {
            const adapter = createAdapter()
            await adapter.add(rick)
            await adapter.add(birdperson)

            const removedId = await adapter.remove(1)
            expect(removedId).toBe(1)
            expect(await adapter.getAll()).toEqual([birdperson])
        })
    })
}
