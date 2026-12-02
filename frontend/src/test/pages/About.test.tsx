import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import About from '@/pages/About'
import { renderWithProviders } from '@/test/testUtils'

describe('About page', () => {
    it('renders the header, overview cards, engineering panel, and quick rules', () => {
        renderWithProviders(<About />, { route: '/about' })

        expect(screen.getByRole('heading', { level: 1, name: 'About this universe' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'What is this?' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Who built it?' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Why build this?' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Architecture & Stack' })).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'How to Play' })).toBeTruthy()
    })

    it('updates the tech stack inspector when selecting another technology pill', () => {
        renderWithProviders(<About />, { route: '/about' })

        expect(screen.getByText(/End-to-end strict typing across the monorepo/i)).toBeTruthy()

        fireEvent.click(screen.getByText('Vitest'))
        expect(screen.getByText(/Unit and integration test suites across shared rules/i)).toBeTruthy()
    })
})
