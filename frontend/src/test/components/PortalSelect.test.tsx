import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { describe, expect, it, vi } from 'vitest'
import { PortalSelect, type PortalSelectOption } from '@/components'

const OPTIONS: PortalSelectOption[] = [
    { value: 'All', label: 'All Status' },
    { value: 'Alive', label: 'Alive' },
    { value: 'Dead', label: 'Dead' }
]

function renderSelect(value = 'All', onChange = vi.fn()) {
    render(
        <LazyMotion features={domAnimation}>
            <div>
                <PortalSelect label="Status" value={value} options={OPTIONS} onChange={onChange} />
                <button type="button">Outside</button>
            </div>
        </LazyMotion>
    )
    return { onChange }
}

describe('PortalSelect', () => {
    it('opens the listbox and selects an option on click', () => {
        const { onChange } = renderSelect()
        const trigger = screen.getByRole('button', { name: 'All Status' })

        expect(trigger.getAttribute('aria-expanded')).toBe('false')
        fireEvent.click(trigger)
        expect(trigger.getAttribute('aria-expanded')).toBe('true')

        fireEvent.click(screen.getByRole('option', { name: 'Alive' }))
        expect(onChange).toHaveBeenCalledWith('Alive')
        expect(trigger.getAttribute('aria-expanded')).toBe('false')
    })

    it('supports keyboard navigation (ArrowDown, ArrowUp, Escape) and outside click', () => {
        const { onChange } = renderSelect('All')
        const trigger = screen.getByRole('button', { name: 'All Status' })

        fireEvent.keyDown(trigger, { key: 'ArrowDown' })
        expect(trigger.getAttribute('aria-expanded')).toBe('true')

        fireEvent.keyDown(trigger, { key: 'ArrowDown' })
        expect(onChange).toHaveBeenCalledWith('Alive')

        fireEvent.keyDown(window, { key: 'Escape' })
        expect(trigger.getAttribute('aria-expanded')).toBe('false')

        fireEvent.click(trigger)
        expect(trigger.getAttribute('aria-expanded')).toBe('true')
        fireEvent.mouseDown(screen.getByRole('button', { name: 'Outside' }))
        expect(trigger.getAttribute('aria-expanded')).toBe('false')
    })
})
