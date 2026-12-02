import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageHeader } from '@/components'

describe('PageHeader', () => {
    it('renders eyebrow, title, and optional subtitle', () => {
        render(
            <PageHeader
                eyebrow="Across the multiverse"
                title="About this universe"
                subtitle="A fullstack TypeScript card battler."
            />
        )

        expect(screen.getByText('Across the multiverse')).toBeTruthy()
        expect(screen.getByRole('heading', { level: 1, name: 'About this universe' })).toBeTruthy()
        expect(screen.getByText('A fullstack TypeScript card battler.')).toBeTruthy()
    })

    it('renders rules pill with separators between items', () => {
        render(
            <PageHeader
                eyebrow="Multiverse Battle Arena"
                title="Choose Your Rival"
                rules={[
                    { label: 'Health', value: '20 HP', color: '#ff8585' },
                    { label: 'Match', value: '8 Turns Max', color: '#39ff88' },
                    { label: 'Dimensions', value: 'Rotate Every 2 Turns', color: '#bef264' }
                ]}
            />
        )

        expect(screen.getByText('20 HP')).toBeTruthy()
        expect(screen.getByText('8 Turns Max')).toBeTruthy()
        expect(screen.getByText('Rotate Every 2 Turns')).toBeTruthy()
        expect(screen.getAllByText('|')).toHaveLength(2)
    })
})
