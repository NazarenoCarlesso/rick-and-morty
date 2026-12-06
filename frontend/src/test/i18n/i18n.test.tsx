import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { NavBar } from '@/components'
import { interpolate } from '@/i18n'
import { renderWithProviders } from '@/test/testUtils'

describe('i18n localization', () => {
    afterEach(() => {
        window.localStorage.clear()
    })

    it('interpolates template variables cleanly', () => {
        expect(interpolate('Open Portal Pack ({cost} PF)', { cost: 100 })).toBe(
            'Open Portal Pack (100 PF)'
        )
        expect(interpolate('No results for "{query}"', { query: 'Morty' })).toBe(
            'No results for "Morty"'
        )
    })

    it('switches NavBar labels between EN and ES and persists locale to localStorage', () => {
        renderWithProviders(<NavBar />, { locale: 'en' })

        expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Battle' })).toBeTruthy()

        const langButton = screen.getByRole('button', { name: 'Switch to Spanish' })
        fireEvent.click(langButton)

        expect(screen.getByRole('link', { name: 'Inicio' })).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Batalla' })).toBeTruthy()
        expect(window.localStorage.getItem('rm_locale')).toBe('es')
    })
})
