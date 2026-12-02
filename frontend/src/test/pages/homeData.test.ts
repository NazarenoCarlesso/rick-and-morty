import { describe, expect, it } from 'vitest'
import { PORTAL_PACK_COST } from '@rick-and-morty/shared'
import { getHomeModeCards } from '@/pages/Home/homeData'

describe('getHomeModeCards', () => {
    it('shows ready pack count when player can afford at least one pack', () => {
        const cards = getHomeModeCards({
            deckCount: 8,
            ownedCount: 15,
            portalFluid: PORTAL_PACK_COST * 2,
            packsReady: 2
        })

        expect(cards).toHaveLength(3)
        expect(cards[1].meta).toBe('15 Owned Cards')
        expect(cards[2].meta).toBe('2 Packs Ready')
    })

    it('shows singular pack label and PF progress when below cost', () => {
        const oneReady = getHomeModeCards({
            deckCount: 8,
            ownedCount: 8,
            portalFluid: PORTAL_PACK_COST,
            packsReady: 1
        })
        expect(oneReady[2].meta).toBe('1 Pack Ready')

        const noneReady = getHomeModeCards({
            deckCount: 8,
            ownedCount: 8,
            portalFluid: 40,
            packsReady: 0
        })
        expect(noneReady[2].meta).toBe(`40 / ${PORTAL_PACK_COST} PF`)
    })
})
