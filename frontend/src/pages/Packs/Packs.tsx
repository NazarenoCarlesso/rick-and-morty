import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useReducedMotion } from 'motion/react'
import {
    DUPLICATE_CARD_REFUND,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    type GameCard as GameCardType,
    type OpenPackResult
} from '@rick-and-morty/shared'
import { resolveGameCards } from '@/adapters'
import { PageHeader, type PageHeaderRule } from '@/components'
import { openPack, useAppDispatch, useAppSelector } from '@/redux'
import { cn } from '@/utils'
import '@/styles/pages/packs.css'
import PackCapsule from './PackCapsule'
import PackRevealGrid from './PackRevealGrid'

const PACK_RULES: PageHeaderRule[] = [
    { label: 'Cost', value: `${PORTAL_PACK_COST} PF`, color: '#39ff88' },
    {
        label: 'Contains',
        value: `${PORTAL_PACK_SIZE} Cards (1 Featured Guaranteed)`,
        color: '#bef264'
    },
    { label: 'Duplicate Bonus', value: `+${DUPLICATE_CARD_REFUND} PF Refund`, color: '#7dd3fc' }
]

export default function Packs() {
    const dispatch = useAppDispatch()
    const shouldReduceMotion = useReducedMotion()
    const { profile, lastPackResult, error } = useAppSelector((state) => state.progression)

    const [opening, setOpening] = useState(false)
    const [revealed, setRevealed] = useState<{
        packResult: OpenPackResult
        cards: GameCardType[]
    } | null>(null)
    const [shaking, setShaking] = useState(false)

    const portalFluid = profile?.portalFluid ?? 0
    const canAfford = portalFluid >= PORTAL_PACK_COST
    const missingPf = Math.max(0, PORTAL_PACK_COST - portalFluid)
    const openButtonClassName = cn('btn', !canAfford && 'btn-locked')
    const openButtonLabel = opening
        ? 'Opening Portal...'
        : `Open Portal Pack (${PORTAL_PACK_COST} PF)`

    useEffect(() => {
        if (!lastPackResult) {
            setRevealed(null)
            return
        }

        let cancelled = false

        resolveGameCards(lastPackResult.pulledCardIds)
            .then((cards) => {
                if (!cancelled) setRevealed({ packResult: lastPackResult, cards })
            })
            .catch(() => {
                if (!cancelled) setRevealed(null)
            })

        return () => {
            cancelled = true
        }
    }, [lastPackResult])

    const handleOpenPack = (): void => {
        if (opening) return
        if (!canAfford) {
            if (!shouldReduceMotion) {
                setShaking(false)
                requestAnimationFrame(() => setShaking(true))
            }
            return
        }

        setOpening(true)
        void dispatch(openPack()).finally(() => {
            setOpening(false)
        })
    }

    const handleShakeEnd = (): void => {
        setShaking(false)
    }

    return (
        <main className="r packs-page">
            <div className="packs-inner">
                <PageHeader
                    eyebrow="Citadel Multiverse Dispenser"
                    title="Portal Booster Packs"
                    rules={PACK_RULES}
                />

                <PackCapsule
                    canAfford={canAfford}
                    opening={opening}
                    shaking={shaking}
                    missingPf={missingPf}
                    onOpen={handleOpenPack}
                    onShakeEnd={handleShakeEnd}
                />

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button
                        type="button"
                        className={openButtonClassName}
                        disabled={opening}
                        aria-disabled={!canAfford || opening}
                        onClick={handleOpenPack}
                    >
                        {openButtonLabel}
                    </button>

                    {!canAfford && (
                        <Link className="btn g" to="/battle">
                            Earn Portal Fluid in Battle ({portalFluid}/{PORTAL_PACK_COST} PF)
                        </Link>
                    )}
                </div>

                {error && (
                    <div className="deck-feedback deck-feedback-err" role="alert">
                        {error}
                    </div>
                )}

                {revealed && revealed.cards.length > 0 && (
                    <PackRevealGrid cards={revealed.cards} packResult={revealed.packResult} />
                )}
            </div>
        </main>
    )
}
