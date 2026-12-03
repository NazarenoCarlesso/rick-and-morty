import { describe, expect, it } from 'vitest'
import { formatAuthError, validate } from '@/utils'

describe('validate', () => {
    it('returns no errors for valid credentials including long passwords without digits', () => {
        const result = validate({
            username: 'nazarenocarlessob@gmail.com',
            password: 'my-super-long-passphrase'
        })
        expect(result.username).toEqual([])
        expect(result.password).toEqual([])
    })

    it('flags empty, invalid, and overly long emails', () => {
        expect(validate({ username: '', password: 'portal1' }).username).toEqual([
            'Email is required'
        ])
        expect(validate({ username: 'not-an-email', password: 'portal1' }).username).toEqual([
            'Must be a valid email'
        ])

        const longEmail = `${'a'.repeat(95)}@citadel.com`
        expect(validate({ username: longEmail, password: 'portal1' }).username).toEqual([
            'Must be 100 characters or shorter'
        ])
    })

    it('flags passwords shorter than 6 characters', () => {
        expect(validate({ username: 'rick@citadel.com', password: 'abc' }).password).toEqual([
            'Must be at least 6 characters'
        ])
    })
})

describe('formatAuthError', () => {
    it('maps Firebase error codes to readable messages', () => {
        expect(formatAuthError(new Error('Firebase: Error (auth/invalid-credential).'))).toBe(
            'Invalid email or password'
        )
        expect(formatAuthError(new Error('Firebase: Error (auth/email-already-in-use).'))).toBe(
            'Email is already registered'
        )
        expect(formatAuthError(new Error('Firebase: Error (auth/popup-closed-by-user).'))).toBe(
            'Google sign-in was cancelled'
        )
    })
})
