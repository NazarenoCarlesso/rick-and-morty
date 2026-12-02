import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from '@/components'

function Boom(): never {
    throw new Error('Dimension collapsed')
}

describe('ErrorBoundary', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders children normally when no error is thrown', () => {
        render(
            <ErrorBoundary>
                <p>Portal stable</p>
            </ErrorBoundary>
        )

        expect(screen.getByText('Portal stable')).toBeTruthy()
    })

    it('catches render errors and displays the recovery fallback', () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

        render(
            <ErrorBoundary>
                <Boom />
            </ErrorBoundary>
        )

        expect(screen.getByRole('alert')).toBeTruthy()
        expect(screen.getByText('Something went wrong')).toBeTruthy()
        expect(screen.getByRole('button', { name: 'Reload Page' })).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Return Home' }).getAttribute('href')).toBe('/')
        expect(consoleErrorSpy).toHaveBeenCalled()
    })
})
