import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'
import SaveIcon from '@mui/icons-material/Save'
import {
    DECK_SIZE,
    MAX_DECK_COST,
    calculateSynergies,
    validateDeck,
    type GameCard as GameCardType
} from '@rick-and-morty/shared'
import { resolveGameCards } from '../adapters'
import { GameCard, PortalCarousel } from '../components'
import { saveActiveDeck, useAppDispatch, useAppSelector } from '../redux'

function autoOptimizeDeck(ownedCards: GameCardType[]): number[] {
    if (ownedCards.length <= DECK_SIZE) {
        return ownedCards.map((c) => c.id)
    }

    // Sort by power-to-cost efficiency, then raw power, ensuring totalCost <= MAX_DECK_COST
    const sorted = [...ownedCards].sort(
        (a, b) => b.basePower / b.cost - a.basePower / a.cost || b.basePower - a.basePower
    )
    const cheapest = [...ownedCards].sort((a, b) => a.cost - b.cost || b.basePower - a.basePower)

    const picked: GameCardType[] = []
    let remainingCost = MAX_DECK_COST

    for (const candidate of sorted) {
        if (picked.length === DECK_SIZE) break
        const slotsLeftAfter = DECK_SIZE - picked.length - 1
        // Reserve at least 1 energy per remaining slot
        if (candidate.cost <= remainingCost - slotsLeftAfter) {
            picked.push(candidate)
            remainingCost -= candidate.cost
        }
    }

    if (picked.length < DECK_SIZE) {
        const pickedIds = new Set(picked.map((c) => c.id))
        for (const fallback of cheapest) {
            if (picked.length === DECK_SIZE) break
            if (!pickedIds.has(fallback.id)) {
                picked.push(fallback)
                pickedIds.add(fallback.id)
            }
        }
    }

    return picked.map((c) => c.id)
}

export default function Deck() {
    const dispatch = useAppDispatch()
    const profile = useAppSelector((state) => state.progression.profile)
    const shouldReduceMotion = useReducedMotion()

    const [ownedCards, setOwnedCards] = useState<GameCardType[]>([])
    const [draftIds, setDraftIds] = useState<number[]>([])
    const [loading, setLoading] = useState(true)
    const [filterText, setFilterText] = useState('')
    const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

    const ownedKey = profile?.ownedCardIds.join(',') ?? ''
    const activeKey = profile?.activeDeckIds.join(',') ?? ''

    useEffect(() => {
        if (!profile) return
        let cancelled = false
        setLoading(true)
        setDraftIds(profile.activeDeckIds)

        resolveGameCards(profile.ownedCardIds)
            .then((cards) => {
                if (!cancelled) {
                    setOwnedCards(cards)
                    setLoading(false)
                }
            })
            .catch(() => {
                if (!cancelled) setLoading(false)
            })

        return () => {
            cancelled = true
        }
    }, [ownedKey, activeKey, profile])

    const cardsById = useMemo(
        () => new Map(ownedCards.map((card) => [card.id, card])),
        [ownedCards]
    )

    const draftCards = useMemo(
        () => draftIds.map((id) => cardsById.get(id)).filter((c): c is GameCardType => Boolean(c)),
        [draftIds, cardsById]
    )

    const validation = useMemo(() => validateDeck(draftCards), [draftCards])
    const synergies = useMemo(() => calculateSynergies(draftCards), [draftCards])

    const availableCollection = useMemo(() => {
        const inSquad = new Set(draftIds)
        const query = filterText.trim().toLowerCase()
        return ownedCards.filter((card) => {
            if (inSquad.has(card.id)) return false
            if (!query) return true
            return (
                card.name.toLowerCase().includes(query) ||
                card.species.toLowerCase().includes(query) ||
                card.rarity.toLowerCase().includes(query) ||
                card.trait.toLowerCase().includes(query) ||
                card.originName.toLowerCase().includes(query)
            )
        })
    }, [ownedCards, draftIds, filterText])

    const hasUnsavedChanges = useMemo(() => {
        if (!profile) return false
        return draftIds.join(',') !== profile.activeDeckIds.join(',')
    }, [draftIds, profile])

    const handleRemove = (id: number): void => {
        setFeedback(null)
        setDraftIds((current) => current.filter((cardId) => cardId !== id))
    }

    const handleAdd = (id: number): void => {
        setFeedback(null)
        if (draftIds.length >= DECK_SIZE) {
            setFeedback({
                type: 'err',
                text: `Squad is full (${DECK_SIZE}/${DECK_SIZE}). Remove a card first.`
            })
            return
        }
        if (!draftIds.includes(id)) {
            setDraftIds((current) => [...current, id])
        }
    }

    const handleAutoOptimize = (): void => {
        setFeedback(null)
        setDraftIds(autoOptimizeDeck(ownedCards))
    }

    const handleSave = async (): Promise<void> => {
        if (!validation.valid) {
            setFeedback({ type: 'err', text: validation.errors[0] || 'Invalid squad.' })
            return
        }
        const action = await dispatch(saveActiveDeck(draftIds))
        if (saveActiveDeck.fulfilled.match(action)) {
            setFeedback({ type: 'ok', text: 'Battle squad saved and ready for the Arena!' })
        } else {
            setFeedback({ type: 'err', text: action.error.message || 'Could not save squad.' })
        }
    }

    const energyPct = Math.min(100, Math.round((validation.totalCost / MAX_DECK_COST) * 100))

    return (
        <main className="r deck-architect-page">
            <div className="deck-architect-inner">
                <section className="glass deck-hud" aria-label="Squad status">
                    <div className="deck-hud-metrics">
                        <div className="deck-metric deck-metric-squad">
                            <span className="deck-metric-label">Squad Size</span>
                            <span
                                className={`deck-metric-value ${
                                    draftCards.length !== DECK_SIZE ? 'deck-metric-over' : ''
                                }`}
                            >
                                {draftCards.length} / {DECK_SIZE}
                            </span>
                        </div>

                        <span className="deck-hud-divider" aria-hidden="true" />

                        <div className="deck-metric deck-metric-energy">
                            <span className="deck-metric-label">Energy Budget</span>
                            <span
                                className={`deck-metric-value ${
                                    validation.totalCost > MAX_DECK_COST ? 'deck-metric-over' : ''
                                }`}
                            >
                                {validation.totalCost} / {MAX_DECK_COST}
                            </span>
                            <div className="deck-energy-bar">
                                <div
                                    className={`deck-energy-fill ${
                                        validation.totalCost > MAX_DECK_COST ? 'deck-energy-fill-over' : ''
                                    }`}
                                    style={{ width: `${energyPct}%` }}
                                />
                            </div>
                        </div>

                        <span className="deck-hud-divider" aria-hidden="true" />

                        <div className="deck-metric deck-synergies-block">
                            <span className="deck-metric-label">Active Synergies</span>
                            <div className="deck-synergies" aria-label="Active synergies">
                                <AnimatePresence initial={false} mode="popLayout">
                                    {synergies.length > 0 ? (
                                        synergies.map((synergy) => (
                                            <motion.span
                                                key={synergy.id}
                                                className={`synergy-pill ${
                                                    synergy.type === 'origin' ? 'synergy-pill-origin' : ''
                                                }`}
                                                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                                                transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: 'easeOut' }}
                                            >
                                                {synergy.label}
                                            </motion.span>
                                        ))
                                    ) : (
                                        <span key="empty-synergies" className="home-card-meta">
                                            Match 2+ same species or origin to activate
                                        </span>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="btn deck-save-btn"
                        disabled={!validation.valid || !hasUnsavedChanges}
                        onClick={handleSave}
                    >
                        <SaveIcon fontSize="small" />
                        <span>Save Squad</span>
                    </button>
                </section>

                <div className="deck-status-slot" aria-live="polite">
                    {feedback ? (
                        <div
                            className={`deck-feedback ${
                                feedback.type === 'ok' ? 'deck-feedback-ok' : 'deck-feedback-err'
                            }`}
                            role="status"
                        >
                            {feedback.text}
                        </div>
                    ) : !validation.valid && validation.errors.length > 0 ? (
                        <div className="deck-feedback deck-feedback-err" role="alert">
                            {validation.errors[0]}
                        </div>
                    ) : hasUnsavedChanges ? (
                        <div className="deck-feedback deck-feedback-neutral">
                            Unsaved squad changes — click Save Squad to confirm your battle deck.
                        </div>
                    ) : (
                        <div className="deck-feedback deck-feedback-neutral">
                            Squad ready for battle — drag cards through the portals or swap from your collection below.
                        </div>
                    )}
                </div>

                {loading && (
                    <p className="detail-message" role="status">Loading your squad...</p>
                )}
            </div>

            {!loading && (
                <>
                    <PortalCarousel ariaLabel="Active 8-card squad">
                        <AnimatePresence initial={false}>
                            {draftCards.map((card, index) => (
                                <motion.div
                                    key={card.id}
                                    style={{ flex: '0 0 auto' }}
                                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                                    transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
                                >
                                    <GameCard
                                        card={card}
                                        positionLabel={`${index + 1}/${DECK_SIZE}`}
                                        onAction={() => handleRemove(card.id)}
                                        actionLabel={`Remove ${card.name} from squad`}
                                        actionDanger
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </PortalCarousel>

                    <div className="deck-architect-inner">
                        <section aria-label="Owned collection">
                            <div className="deck-toolbar">
                                <div className="deck-filter-wrap">
                                    <input
                                        type="search"
                                        className="deck-filter-input"
                                        placeholder="Filter collection by name, species, rarity, trait..."
                                        value={filterText}
                                        onChange={(event) => setFilterText(event.target.value)}
                                    />
                                    {filterText && (
                                        <button
                                            type="button"
                                            className="deck-filter-clear"
                                            onClick={() => setFilterText('')}
                                            aria-label="Clear filter"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                    <button
                                        type="button"
                                        className="btn g"
                                        onClick={handleAutoOptimize}
                                    >
                                        <AutoFixHighIcon fontSize="small" />
                                        <span>Auto-Optimize</span>
                                    </button>
                                    <Link className="btn" to="/packs">
                                        Open Portal Packs
                                    </Link>
                                </div>
                            </div>

                            {availableCollection.length > 0 ? (
                                <div className="deck-collection-grid" style={{ marginTop: 18 }}>
                                    {availableCollection.map((card) => (
                                        <GameCard
                                            key={card.id}
                                            card={card}
                                            compact
                                            onClick={() => handleAdd(card.id)}
                                            onAction={() => handleAdd(card.id)}
                                            actionLabel={`Add ${card.name} to squad`}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="home-card-meta" style={{ marginTop: 18 }}>
                                    {ownedCards.length <= DECK_SIZE
                                        ? 'All your unlocked cards are currently in your active squad. Open Portal Packs to expand your collection!'
                                        : 'No bench cards match that filter.'}
                                </p>
                            )}
                        </section>
                    </div>
                </>
            )}
        </main>
    )
}
