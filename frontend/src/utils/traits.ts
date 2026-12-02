import type { ComponentType } from 'react'
import type { CardTrait } from '@rick-and-morty/shared'
import { BoltIcon, LocalFireDepartmentIcon, ShieldIcon, type IconProps } from '../components/Icons'

export interface TraitMeta {
    shortName: string
    label: string
    description: string
    Icon: ComponentType<IconProps>
}

export const TRAIT_META: Record<CardTrait, TraitMeta> = {
    steady: {
        shortName: 'Steady',
        label: 'Steady +1',
        description: 'Constant +1 PWR in every clash.',
        Icon: ShieldIcon
    },
    last_breath: {
        shortName: 'Last Breath',
        label: 'Last Breath',
        description: 'If defeated, grants +2 PWR carry-over to your next played card.',
        Icon: LocalFireDepartmentIcon
    },
    chaos: {
        shortName: 'Chaos',
        label: 'Chaos +0..3',
        description: 'Rolls +0 to +3 random PWR on reveal (+2 extra on Planet Squanch).',
        Icon: BoltIcon
    }
}

export function getTraitMeta(trait: CardTrait): TraitMeta {
    return TRAIT_META[trait]
}
