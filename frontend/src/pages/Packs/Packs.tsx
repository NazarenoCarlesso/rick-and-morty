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
import { interpolate, useTranslation } from '@/i18n'
import { openPack, useAppDispatch, useAppSelector } from '@/redux'
import { cn } from '@/utils'
import '@/styles/pages/packs.css'
import PackCapsule from './PackCapsule'
import PackRevealGrid from './PackRevealGrid'

export default function Packs() {
    const dispatch = useAppDispatch()
    const { t } = useTranslation()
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
        ? t.packs.opening
        : interpolate(t.packs.openPack, { cost: PORTAL_PACK_COST })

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

    const packRules: PageHeaderRule[] = [
        { label: t.packs.ruleCost, value: `${PORTAL_PACK_COST} PF`, color: '#39ff88' },
        {
            label: t.packs.ruleContains,
            value: interpolate(t.packs.ruleContainsVal, { size: PORTAL_PACK_SIZE }),
            color: '#bef264'
        },
        {
            label: t.packs.ruleDuplicate,
            value: interpolate(t.packs.ruleDuplicateVal, { refund: DUPLICATE_CARD_REFUND }),
            color: '#7dd3fc'
        }
    ]

    return (
        <main className="r packs-page">
            <div className="packs-inner">
                <PageHeader
                    eyebrow={t.packs.eyebrow}
                    title={t.packs.title}
                    rules={packRules}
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
                            {interpolate(t.packs.earnPf, {
                                current: portalFluid,
                                cost: PORTAL_PACK_COST
                            })}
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
