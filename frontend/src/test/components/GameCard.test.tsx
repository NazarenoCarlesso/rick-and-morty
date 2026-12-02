import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { GameCard as GameCardType } from '@rick-and-morty/shared'
import { GameCard } from '@/components'

const SAMPLE_CARD: GameCardType = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    species: 'Human',
    gender: 'Male',
    status: 'Alive',
    originName: 'Earth (C-137)',
    episodeCount: 51,
    rarity: 'legendary',
    basePower: 9,
    cost: 4,
    trait: 'steady'
}

describe('GameCard', () => {
    it('renders card stats, trait, rarity, and detail link', () => {
        render(
            <MemoryRouter>
                <GameCard card={SAMPLE_CARD} positionLabel="1/8" />
            </MemoryRouter>
        )

        expect(screen.getByRole('link', { name: 'Rick Sanchez' }).getAttribute('href')).toBe(
            '/detail/1'
        )
        expect(screen.getByText('PWR 9')).toBeTruthy()
        expect(screen.getByText('Steady +1')).toBeTruthy()
        expect(screen.getByText('legendary')).toBeTruthy()
        expect(screen.getByText('1/8')).toBeTruthy()
    })

    it('handles card click, keyboard activation, and stops propagation on action button', () => {
        const onClick = vi.fn()
        const onAction = vi.fn()

        const { container } = render(
            <MemoryRouter>
                <GameCard
                    card={SAMPLE_CARD}
                    onClick={onClick}
                    onAction={onAction}
                    actionLabel="Remove Rick Sanchez"
                    actionDanger
                />
            </MemoryRouter>
        )

        const cardArticle = container.querySelector('article')!
        fireEvent.click(cardArticle)
        fireEvent.keyDown(cardArticle, { key: 'Enter' })
        expect(onClick).toHaveBeenCalledTimes(2)

        fireEvent.click(screen.getByRole('button', { name: 'Remove Rick Sanchez' }))
        expect(onAction).toHaveBeenCalledTimes(1)
        expect(onClick).toHaveBeenCalledTimes(2)
    })

    it('disables interaction when playedLabel is set and falls back when image errors', () => {
        const onClick = vi.fn()

        render(
            <MemoryRouter>
                <GameCard card={SAMPLE_CARD} playedLabel="Played T2" onClick={onClick} />
            </MemoryRouter>
        )

        expect(screen.getByText('Played T2')).toBeTruthy()
        fireEvent.click(screen.getByRole('button'))
        expect(onClick).not.toHaveBeenCalled()

        const img = screen.getByAltText('Rick Sanchez')
        fireEvent.error(img)
        expect(screen.getByRole('img', { name: 'Rick Sanchez' })).toBeTruthy()
    })
})
