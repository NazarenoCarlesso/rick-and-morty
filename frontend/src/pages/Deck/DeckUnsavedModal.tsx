import { useEffect } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'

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
                            Unsaved Squad Changes
                        </h2>
                        <p className="deck-modal-text">
                            You have modified your active battle squad without saving. What would
                            you like to do?
                        </p>
                        <div className="deck-modal-actions">
                            <button type="button" className="btn g" onClick={onStay}>
                                Stay
                            </button>
                            <button
                                type="button"
                                className="btn g deck-modal-discard"
                                onClick={onDiscard}
                            >
                                Discard &amp; Leave
                            </button>
                            {canSave && (
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={saving}
                                    onClick={onSaveAndLeave}
                                >
                                    {saving ? 'Saving...' : 'Save & Leave'}
                                </button>
                            )}
                        </div>
                    </m.div>
                </m.div>
            )}
        </AnimatePresence>
    )
}
