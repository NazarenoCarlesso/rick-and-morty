import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authAdapter } from '@/adapters'
import SignIn from '@/pages/SignIn'
import { renderWithProviders } from '@/test/testUtils'

describe('SignIn page', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('shows validation errors and disables submit for invalid credentials', () => {
        renderWithProviders(<SignIn />, { route: '/signin' })

        const emailInput = screen.getByLabelText('Email')
        const passwordInput = screen.getByLabelText('Password')
        const submitButton = screen.getByRole('button', { name: 'Sign in' }) as HTMLButtonElement

        fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
        fireEvent.blur(emailInput)
        fireEvent.change(passwordInput, { target: { value: 'abc' } })
        fireEvent.blur(passwordInput)

        expect(screen.getByText('Must be a valid email')).toBeTruthy()
        expect(screen.getByText('Must be at least 6 characters')).toBeTruthy()
        expect(submitButton.disabled).toBe(true)
    })

    it('logs in via authAdapter and navigates to Home', async () => {
        const loginSpy = vi.spyOn(authAdapter, 'login').mockResolvedValue({
            id: 'user-1',
            email: 'rick@citadel.io',
            displayName: 'Rick C-137',
            avatarUrl: null
        })

        renderWithProviders(
            <Routes>
                <Route path="/signin" element={<SignIn />} />
                <Route path="/" element={<p>Home Destination</p>} />
            </Routes>,
            { route: '/signin' }
        )

        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: 'rick@citadel.io' }
        })
        fireEvent.change(screen.getByLabelText('Password'), {
            target: { value: 'portal123' }
        })

        const submitButton = screen.getByRole('button', { name: 'Sign in' }) as HTMLButtonElement
        expect(submitButton.disabled).toBe(false)

        fireEvent.submit(submitButton.closest('form')!)

        await waitFor(() => expect(screen.getByText('Home Destination')).toBeTruthy())
        expect(loginSpy).toHaveBeenCalledWith({
            email: 'rick@citadel.io',
            password: 'portal123'
        })
    })

    it('switches to Create account mode, registers, and shows server errors on failure', async () => {
        const registerSpy = vi
            .spyOn(authAdapter, 'register')
            .mockRejectedValue(new Error('Email is already registered'))

        renderWithProviders(<SignIn />, { route: '/signin' })

        fireEvent.click(screen.getByRole('tab', { name: 'Create account' }))

        fireEvent.change(screen.getByLabelText('Display name'), {
            target: { value: 'Rick C-137' }
        })
        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: 'rick@citadel.io' }
        })
        fireEvent.change(screen.getByLabelText('Password'), {
            target: { value: 'portal123' }
        })

        const submitButton = (await screen.findByRole('button', {
            name: 'Create account'
        })) as HTMLButtonElement
        fireEvent.submit(submitButton.closest('form')!)

        const alert = await screen.findByRole('alert')
        expect(alert.textContent).toBe('Email is already registered')
        expect(registerSpy).toHaveBeenCalledWith({
            email: 'rick@citadel.io',
            password: 'portal123',
            displayName: 'Rick C-137'
        })
    })
})
