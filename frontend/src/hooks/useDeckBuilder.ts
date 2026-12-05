import { useEffect, useMemo, useState } from 'react'
import {
    DECK_SIZE,
    autoOptimizeDeck,
    calculateSynergies,
    validateDeck,
    type GameCard as GameCardType
} from '@rick-and-morty/shared'
import { resolveGameCards } from '@/adapters'
import { saveActiveDeck, useAppDispatch, useAppSelector } from '@/redux'

export interface DeckFeedback {
    type: 'ok' | 'err'
    text: string
}

export function useDeckBuilder() {
    const dispatch = useAppDispatch()
    const profile = useAppSelector((state) => state.progression.profile)

    const [ownedCards, setOwnedCards] = useState<GameCardType[]>([])
    const [draftIds, setDraftIds] = useState<number[]>([])
    const [loading, setLoading] = useState(true)
    const [filterText, setFilterText] = useState('')
    const [feedback, setFeedback] = useState<DeckFeedback | null>(null)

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

    const removeCard = (id: number): void => {
        setFeedback(null)
        setDraftIds((current) => current.filter((cardId) => cardId !== id))
    }

    const addCard = (id: number): void => {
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

    const swapCard = (squadCardId: number, benchCardId: number): void => {
        setFeedback(null)
        setDraftIds((current) => {
            if (current.includes(benchCardId)) return current
            return current.map((id) => (id === squadCardId ? benchCardId : id))
        })
    }

    const discardChanges = (): void => {
        if (!profile) return
        setFeedback(null)
        setDraftIds(profile.activeDeckIds)
    }

    const autoOptimize = (): void => {
        setFeedback(null)
        setDraftIds(autoOptimizeDeck(ownedCards))
    }

    const saveDeck = async (): Promise<boolean> => {
        if (!validation.valid) {
            setFeedback({ type: 'err', text: validation.errors[0] || 'Invalid squad.' })
            return false
        }

        const action = await dispatch(saveActiveDeck(draftIds))
        if (saveActiveDeck.fulfilled.match(action)) {
            setFeedback({ type: 'ok', text: 'Battle squad saved and ready for the Arena!' })
            return true
        }
        setFeedback({ type: 'err', text: action.error.message || 'Could not save squad.' })
        return false
    }

    return {
        ownedCount: ownedCards.length,
        draftCards,
        availableCollection,
        validation,
        synergies,
        loading,
        filterText,
        feedback,
        hasUnsavedChanges,
        setFilterText,
        addCard,
        removeCard,
        swapCard,
        discardChanges,
        autoOptimize,
        saveDeck
    }
}
