import type { PowerBreakdown } from '@rick-and-morty/shared'

export function formatBreakdown(b: PowerBreakdown): string {
    const parts = [`Base ${b.basePower}`]
    if (b.dimensionBonus) parts.push(`Dim +${b.dimensionBonus}`)
    if (b.synergyBonus) parts.push(`Syn +${b.synergyBonus}`)
    if (b.traitBonus) parts.push(`Trait +${b.traitBonus}`)
    if (b.carryOverBonus) parts.push(`Carry +${b.carryOverBonus}`)
    return `${parts.join(' · ')} = ${b.totalPower}`
}
