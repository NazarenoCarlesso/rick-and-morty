import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import {
    DUPLICATE_CARD_REFUND,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    type GameCard as GameCardType
} from '@rick-and-morty/shared'
import { resolveGameCards } from '../adapters'
import { GameCard } from '../components'
import { openPack, useAppDispatch, useAppSelector } from '../redux'

export default function Packs() {
    const dispatch = useAppDispatch()
    const shouldReduceMotion = useReducedMotion()
    const { profile, lastPackResult, error } = useAppSelector((state) => state.progression)

    const [opening, setOpening] = useState(false)
    const [revealedCards, setRevealedCards] = useState<GameCardType[]>([])
    const [shaking, setShaking] = useState(false)
    const packRef = useRef<HTMLDivElement>(null)

    const handlePackMouseMove = (event: MouseEvent<HTMLDivElement>) => {
        if (!packRef.current) return
        const rect = packRef.current.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return

        const x = (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height
        const rotateX = ((0.5 - y) * 14).toFixed(2)
        const rotateY = ((x - 0.5) * 14).toFixed(2)

        packRef.current.style.setProperty('--rx', `${rotateX}deg`)
        packRef.current.style.setProperty('--ry', `${rotateY}deg`)
        packRef.current.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
        packRef.current.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }

    const handlePackMouseLeave = () => {
        if (!packRef.current) return
        packRef.current.style.setProperty('--rx', '0deg')
        packRef.current.style.setProperty('--ry', '0deg')
        packRef.current.style.setProperty('--mx', '50%')
        packRef.current.style.setProperty('--my', '50%')
    }

    const portalFluid = profile?.portalFluid ?? 0
    const canAfford = portalFluid >= PORTAL_PACK_COST
    const missingPf = Math.max(0, PORTAL_PACK_COST - portalFluid)

    const pulledKey = lastPackResult?.pulledCardIds.join(',') ?? ''

    useEffect(() => {
        if (!lastPackResult) return
        let cancelled = false

        resolveGameCards(lastPackResult.pulledCardIds)
            .then((cards) => {
                if (!cancelled) setRevealedCards(cards)
            })
            .catch(() => {
                if (!cancelled) setRevealedCards([])
            })

        return () => {
            cancelled = true
        }
    }, [pulledKey, lastPackResult])

    const handleOpenPack = async (): Promise<void> => {
        if (opening) return
        if (!canAfford) {
            if (!shouldReduceMotion) {
                setShaking(false)
                requestAnimationFrame(() => setShaking(true))
            }
            return
        }
        setOpening(true)
        await dispatch(openPack())
        setOpening(false)
    }

    const newCardSet = new Set(lastPackResult?.newCardIds ?? [])

    return (
        <main className="r packs-page">
            <div className="packs-inner">
                <header>
                    <p className="about-eyebrow">Citadel Multiverse Dispenser</p>
                    <h1 style={{ margin: '6px 0 12px', fontSize: 'clamp(30px, 4vw, 44px)' }}>
                        Portal Booster Packs
                    </h1>
                    <div className="packs-rules-pill">
                        <span>
                            Cost: <strong style={{ color: '#39ff88' }}>{PORTAL_PACK_COST} PF</strong>
                        </span>
                        <span>|</span>
                        <span>
                            Contains:{' '}
                            <strong style={{ color: '#bef264' }}>
                                {PORTAL_PACK_SIZE} Cards (1 Featured Guaranteed)
                            </strong>
                        </span>
                        <span>|</span>
                        <span>
                            Duplicate Bonus:{' '}
                            <strong style={{ color: '#7dd3fc' }}>+{DUPLICATE_CARD_REFUND} PF Refund</strong>
                        </span>
                    </div>
                </header>

                <div
                    ref={packRef}
                    className={`pack-capsule${canAfford && !opening ? ' pack-capsule-ready' : ''}${
                        shaking ? ' pack-capsule-shake' : ''
                    }`}
                    role="button"
                    tabIndex={0}
                    aria-label={
                        canAfford
                            ? `Open Portal Pack - Series 1 (${PORTAL_PACK_COST} PF)`
                            : `Portal Pack locked — need ${missingPf} more Portal Fluid`
                    }
                    onMouseMove={handlePackMouseMove}
                    onMouseLeave={handlePackMouseLeave}
                    onAnimationEnd={() => setShaking(false)}
                    onClick={() => void handleOpenPack()}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            void handleOpenPack()
                        }
                    }}
                >
                    <div className="pack-sheen" aria-hidden="true" />

                    <div className="pack-capsule-top">
                        <span className="pack-series-label">Series 1</span>
                        <span className="pack-cards-label">{PORTAL_PACK_SIZE} Cards</span>
                    </div>

                    <div className="pack-vortex-area" aria-hidden="true">
                        <div className="pack-ambient-aura" />
                        <div className="pack-ring-outer" />
                        <div className="pack-core">
                            <div className="pack-ticket-icon">
                                <svg
                                    className="pack-ticket-star"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                                </svg>
                            </div>
                        </div>
                        <span className="pack-sparkle-dot pack-dot-1" />
                        <span className="pack-sparkle-dot pack-dot-2" />
                        <span className="pack-sparkle-dot pack-dot-3" />
                    </div>

                    <div className="pack-titles">
                        <div className="pack-title">PORTAL PACK</div>
                        <div className="pack-subtitle">Multiverse Edition</div>
                    </div>

                    <span className="pack-guaranteed-badge">1 Guaranteed Featured</span>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button
                        type="button"
                        className={`btn${!canAfford ? ' btn-locked' : ''}`}
                        disabled={opening}
                        aria-disabled={!canAfford || opening}
                        onClick={() => void handleOpenPack()}
                    >
                        {opening
                            ? 'Opening Portal...'
                            : `Open Portal Pack (${PORTAL_PACK_COST} PF)`}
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

                {lastPackResult && revealedCards.length > 0 && (
                    <section className="packs-reveal-section" aria-label="Revealed pack cards">
                        <div className="packs-reveal-header">
                            <span>Recent Pack Drop ({revealedCards.length} Revealed Cards)</span>
                            <span>
                                {lastPackResult.newCardIds.length} New ·{' '}
                                {lastPackResult.duplicateCardIds.length} Duplicate
                                {lastPackResult.duplicateRefund > 0
                                    ? ` (+${lastPackResult.duplicateRefund} PF Refunded)`
                                    : ''}
                            </span>
                        </div>

                        <div className="packs-reveal-grid">
                            {revealedCards.map((card, idx) => {
                                const isNew = newCardSet.has(card.id)
                                return (
                                    <motion.div
                                        key={`${pulledKey}-${card.id}`}
                                        initial={
                                            shouldReduceMotion
                                                ? false
                                                : { opacity: 0, y: 16, scale: 0.92 }
                                        }
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{
                                            duration: shouldReduceMotion ? 0 : 0.28,
                                            delay: shouldReduceMotion ? 0 : idx * 0.06,
                                            ease: [0.22, 1, 0.36, 1]
                                        }}
                                    >
                                        <GameCard
                                            card={card}
                                            compact
                                            ribbon={
                                                isNew
                                                    ? { label: 'NEW!', variant: 'new' }
                                                    : {
                                                          label: `+${DUPLICATE_CARD_REFUND} PF DUP`,
                                                          variant: 'dup'
                                                      }
                                            }
                                        />
                                    </motion.div>
                                )
                            })}
                        </div>
                    </section>
                )}
            </div>
        </main>
    )
}
