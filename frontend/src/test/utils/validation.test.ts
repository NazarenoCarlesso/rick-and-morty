import { describe, expect, it } from 'vitest'
import { validate } from '@/utils'

describe('validate', () => {
    it('returns no errors for valid credentials', () => {
        const result = validate({ username: 'rick@citadel.com', password: 'portal1' })
        expect(result.username).toEqual([])
        expect(result.password).toEqual([])
    })

    it('flags empty, invalid, and overly long emails', () => {
        expect(validate({ username: '', password: 'portal1' }).username).toEqual([
            'An email is required',
            'Must be a valid email'
        ])

        const longEmail = `${'a'.repeat(30)}@citadel.com`
        expect(validate({ username: longEmail, password: 'portal1' }).username).toContain(
            'Must be 35 characters or shorter'
        )
    })

    it('flags passwords that are too short, too long, or missing a number', () => {
        expect(validate({ username: 'rick@citadel.com', password: 'abc' }).password).toEqual([
            'Must be 6 characters or longer',
            'Must contain a number'
        ])

        expect(
            validate({ username: 'rick@citadel.com', password: 'verylongpassword1' }).password
        ).toEqual(['Must be 10 characters or shorter'])
    })
})
