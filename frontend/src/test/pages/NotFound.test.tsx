import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import NotFound from '@/pages/NotFound'
import { renderWithProviders } from '@/test/testUtils'

describe('NotFound page', () => {
    it('renders 404 heading, invalid pathname pill, and recovery links', () => {
        renderWithProviders(<NotFound />, { route: '/deck2' })

        expect(screen.getByText('404')).toBeTruthy()
        expect(screen.getByRole('heading', { level: 1, name: 'Dimension not found' })).toBeTruthy()
        expect(screen.getByText('/deck2')).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Return Home' }).getAttribute('href')).toBe('/')
        expect(screen.getByRole('link', { name: 'Enter Arena' }).getAttribute('href')).toBe(
            '/battle'
        )
    })
})
