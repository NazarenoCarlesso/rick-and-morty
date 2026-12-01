import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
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
    const { profile, lastPackResult, error } = useAppSelector((state) => state.progression)

    const [opening, setOpening] = useState(false)
    const [revealedCards, setRevealedCards] = useState<GameCardType[]>([])

    const portalFluid = profile?.portalFluid ?? 0
    const canAfford = portalFluid >= PORTAL_PACK_COST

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
        if (!canAfford || opening) return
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
                            <strong style={{ color: '#fde047' }}>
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

                <motion.div
                    className="pack-capsule"
                    whileHover={canAfford ? { scale: 1.03, y: -4 } : undefined}
                    transition={{ duration: 0.25 }}
                >
                    <div className="pack-capsule-top">
                        <span>SERIES 1</span>
                        <span>{PORTAL_PACK_SIZE} CARDS</span>
                    </div>

                    <div className="pack-vortex" aria-hidden="true">
                        <div className="pack-vortex-inner">
                            <AutoAwesomeIcon fontSize="large" />
                        </div>
                    </div>

                    <div>
                        <div className="wm" style={{ fontSize: 22 }}>
                            PORTAL PACK
                        </div>
                        <div style={{ fontSize: 12, color: '#9fd8b4', marginTop: 4 }}>
                            Multiverse Edition
                        </div>
                    </div>

                    <span className="home-card-badge">1 Guaranteed Featured</span>
                </motion.div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button
                        type="button"
                        className="btn"
                        disabled={!canAfford || opening}
                        onClick={handleOpenPack}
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
                                        initial={{ opacity: 0, y: 18 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.08 }}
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
