import { fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import SignIn from '@/pages/SignIn'
import { renderWithProviders } from '@/test/testUtils'

describe('SignIn page', () => {
    it('shows validation errors and disables submit for invalid credentials', () => {
        renderWithProviders(<SignIn />, { route: '/signin' })

        const emailInput = screen.getByLabelText('Email')
        const passwordInput = screen.getByLabelText('Password')
        const submitButton = screen.getByRole('button', { name: 'Sign in' }) as HTMLButtonElement

        fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
        fireEvent.change(passwordInput, { target: { value: 'abc' } })

        expect(screen.getByText('Must be a valid email')).toBeTruthy()
        expect(screen.getByText('Must be 6 characters or longer')).toBeTruthy()
        expect(screen.getByText('Must contain a number')).toBeTruthy()
        expect(submitButton.disabled).toBe(true)
    })

    it('navigates to Home when submitting valid credentials', () => {
        renderWithProviders(
            <Routes>
                <Route path="/signin" element={<SignIn />} />
                <Route path="/" element={<p>Home Destination</p>} />
            </Routes>,
            { route: '/signin' }
        )

        const submitButton = screen.getByRole('button', { name: 'Sign in' }) as HTMLButtonElement
        expect(submitButton.disabled).toBe(false)

        fireEvent.submit(submitButton.closest('form')!)
        expect(screen.getByText('Home Destination')).toBeTruthy()
    })
})
