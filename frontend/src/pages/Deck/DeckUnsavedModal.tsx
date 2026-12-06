import { useEffect } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useTranslation } from '@/i18n'

export interface DeckUnsavedModalProps {
    open: boolean
    canSave: boolean
    saving: boolean
    onStay: () => void
    onDiscard: () => void
    onSaveAndLeave: () => void
}

const BACKDROP_INITIAL = { opacity: 0 } as const
const BACKDROP_ANIMATE = { opacity: 1 } as const
const MODAL_INITIAL = { opacity: 0, scale: 0.94, y: 10 } as const
const MODAL_ANIMATE = { opacity: 1, scale: 1, y: 0 } as const

export default function DeckUnsavedModal({
    open,
    canSave,
    saving,
    onStay,
    onDiscard,
    onSaveAndLeave
}: DeckUnsavedModalProps) {
    const { t } = useTranslation()
    const shouldReduceMotion = Boolean(useReducedMotion())

    useEffect(() => {
        if (!open) return
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') onStay()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [open, onStay])

    return (
        <AnimatePresence>
            {open && (
                <m.div
                    className="deck-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="deck-unsaved-title"
                    initial={shouldReduceMotion ? false : BACKDROP_INITIAL}
                    animate={BACKDROP_ANIMATE}
                    exit={shouldReduceMotion ? undefined : BACKDROP_INITIAL}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
                    onClick={onStay}
                >
                    <m.div
                        className="glass deck-modal-card"
                        initial={shouldReduceMotion ? false : MODAL_INITIAL}
                        animate={MODAL_ANIMATE}
                        exit={shouldReduceMotion ? undefined : MODAL_INITIAL}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <h2 id="deck-unsaved-title" className="deck-modal-title">
                            {t.deck.modalTitle}
                        </h2>
                        <p className="deck-modal-text">{t.deck.modalText}</p>
                        <div className="deck-modal-actions">
                            <button type="button" className="btn g" onClick={onStay}>
                                {t.deck.stay}
                            </button>
                            <button
                                type="button"
                                className="btn g deck-modal-discard"
                                onClick={onDiscard}
                            >
                                {t.deck.discardAndLeave}
                            </button>
                            {canSave && (
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={saving}
                                    onClick={onSaveAndLeave}
                                >
                                    {saving ? t.deck.saving : t.deck.saveAndLeave}
                                </button>
                            )}
                        </div>
                    </m.div>
                </m.div>
            )}
        </AnimatePresence>
    )
}
