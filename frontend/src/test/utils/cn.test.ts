import { describe, expect, it } from 'vitest'
import { cn } from '@/utils'

describe('cn', () => {
    it('joins truthy class names separated by spaces', () => {
        expect(cn('btn', 'btn-primary', 'active')).toBe('btn btn-primary active')
    })

    it('filters out falsy values', () => {
        expect(cn('card', false, null, undefined, '', 'selected')).toBe('card selected')
    })

    it('returns an empty string when no truthy classes are provided', () => {
        expect(cn(false, null, undefined)).toBe('')
    })
})
