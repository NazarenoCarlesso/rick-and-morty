import {
    DECK_SIZE,
    MAX_DECK_COST,
    MAX_TURNS,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    STARTING_HP
} from '@rick-and-morty/shared'

import type { FeatureBadgeVariant } from '@/components'
import { en, interpolate, type TranslationDictionary } from '@/i18n'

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

export function getHomeModeCards(
    { deckCount, ownedCount, portalFluid, packsReady }: HomeStats,
    t: TranslationDictionary = en
): HomeModeCard[] {
    const packsMeta =
        packsReady > 0
            ? interpolate(
                  packsReady > 1 ? t.home.packsMetaReadyPlural : t.home.packsMetaReady,
                  { count: packsReady }
              )
            : `${portalFluid} / ${PORTAL_PACK_COST} PF`

    return [
        {
            id: 'battle',
            icon: 'battle',
            badge: interpolate(t.home.arenaBadge, { hp: STARTING_HP, turns: MAX_TURNS }),
            badgeVariant: 'danger',
            title: t.home.arenaTitle,
            description: t.home.arenaDesc,
            meta: interpolate(t.home.arenaMeta, { count: 3 }),
            ctaLabel: t.home.arenaCta,
            ctaTo: '/battle'
        },
        {
            id: 'deck',
            icon: 'deck',
            badge: interpolate(t.home.deckBadge, {
                deckCount,
                deckSize: DECK_SIZE,
                maxCost: MAX_DECK_COST
            }),
            badgeVariant: 'default',
            title: t.home.deckTitle,
            description: interpolate(t.home.deckDesc, {
                deckSize: DECK_SIZE,
                maxCost: MAX_DECK_COST
            }),
            meta: interpolate(t.home.deckMeta, { count: ownedCount }),
            ctaLabel: t.home.deckCta,
            ctaTo: '/deck'
        },
        {
            id: 'packs',
            icon: 'packs',
            badge: interpolate(t.home.packsBadge, {
                cost: PORTAL_PACK_COST,
                size: PORTAL_PACK_SIZE
            }),
            badgeVariant: 'gold',
            title: t.home.packsTitle,
            description: interpolate(t.home.packsDesc, { size: PORTAL_PACK_SIZE }),
            meta: packsMeta,
            ctaLabel: t.home.packsCta,
            ctaTo: '/packs'
        }
    ]
}
