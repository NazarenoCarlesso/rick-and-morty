import {
    DECK_SIZE,
    MAX_DECK_COST,
    MAX_TURNS,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    STARTING_HP
} from '@rick-and-morty/shared'

import type { FeatureBadgeVariant } from '@/components'

export type HomeModeIcon = 'battle' | 'deck' | 'packs'

export interface HomeModeCard {
    id: string
    icon: HomeModeIcon
    badge: string
    badgeVariant: FeatureBadgeVariant
    title: string
    description: string
    meta: string
    ctaLabel: string
    ctaTo: string
}

export interface HomeStats {
    deckCount: number
    ownedCount: number
    portalFluid: number
    packsReady: number
}

export function getHomeModeCards({
    deckCount,
    ownedCount,
    portalFluid,
    packsReady
}: HomeStats): HomeModeCard[] {
    const packsMeta =
        packsReady > 0
            ? `${packsReady} Pack${packsReady > 1 ? 's' : ''} Ready`
            : `${portalFluid} / ${PORTAL_PACK_COST} PF`

    return [
        {
            id: 'battle',
            icon: 'battle',
            badge: `${STARTING_HP} HP · ${MAX_TURNS} TURNS`,
            badgeVariant: 'danger',
            title: 'Multiverse Arena',
            description:
                'Clash across rotating dimensions. Deal direct HP damage using species synergies, origin bonds, and tactical traits.',
            meta: '3 Rival Presets',
            ctaLabel: 'Enter Arena',
            ctaTo: '/battle'
        },
        {
            id: 'deck',
            icon: 'deck',
            badge: `${deckCount}/${DECK_SIZE} CARDS · ${MAX_DECK_COST} MAX ENERGY`,
            badgeVariant: 'default',
            title: 'Deck Architect',
            description: `Build an ${DECK_SIZE}-card squad within a ${MAX_DECK_COST} Energy budget. Balance Legendary power with low-cost counters.`,
            meta: `${ownedCount} Owned Cards`,
            ctaLabel: 'Build Deck',
            ctaTo: '/deck'
        },
        {
            id: 'packs',
            icon: 'packs',
            badge: `${PORTAL_PACK_COST} PF · ${PORTAL_PACK_SIZE} CARDS`,
            badgeVariant: 'gold',
            title: 'Portal Packs',
            description: `Crack open interdimensional packs of ${PORTAL_PACK_SIZE} cards with 1 guaranteed featured character. Earn Portal Fluid in battle.`,
            meta: packsMeta,
            ctaLabel: 'Open Packs',
            ctaTo: '/packs'
        }
    ]
}
