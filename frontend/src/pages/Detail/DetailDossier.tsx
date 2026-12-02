import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion, type Transition } from 'motion/react'
import type { CharacterDetail, GameCard as GameCardType } from '@rick-and-morty/shared'
import { FavoriteBorderIcon, FavoriteIcon } from '@/components'
import { cn } from '@/utils'
import DetailCombatProfile from './DetailCombatProfile'

const DOSSIER_INITIAL = { opacity: 0 } as const
const DOSSIER_ANIMATE = { opacity: 1 } as const
const FAV_PULSE_ANIMATE = { scale: [1, 1.32, 1] }
const FAV_STATIC_ANIMATE = { scale: 1 }
const FAV_TRANSITION: Transition = { duration: 0.24, ease: 'easeOut' }

export interface DetailDossierProps {
    character: CharacterDetail
    gameCard: GameCardType
    isOwned: boolean
    isFav: boolean
    onToggleFavorite: () => void
}

export default function DetailDossier({
    character,
    gameCard,
    isOwned,
    isFav,
    onToggleFavorite
}: DetailDossierProps) {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const [isLongName, setIsLongName] = useState(false)
    const nameRef = useRef<HTMLHeadingElement>(null)

    useLayoutEffect(() => {
        const el = nameRef.current
        if (!el) return
        el.classList.remove('detail-name-long')
        setIsLongName(el.scrollHeight > 62)
    }, [character.name])

    const dossierTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.22,
        ease: 'easeInOut'
    }
    const favAnimate = !shouldReduceMotion && isFav ? FAV_PULSE_ANIMATE : FAV_STATIC_ANIMATE
    const favButtonClassName = cn('btn g detail-fav-btn', isFav && 'detail-fav-active')

    return (
        <section className="glass detail-info" aria-labelledby="character-name">
            <motion.div
                key={character.id}
                initial={shouldReduceMotion ? false : DOSSIER_INITIAL}
                animate={DOSSIER_ANIMATE}
                transition={dossierTransition}
            >
                <div className="detail-header-row">
                    <p className="detail-eyebrow">Character Combat Dossier</p>
                    <span className={`detail-rarity-badge detail-rarity-${gameCard.rarity}`}>
                        {gameCard.rarity} card
                    </span>
                </div>

                <div className="detail-name-slot">
                    <h1
                        ref={nameRef}
                        id="character-name"
                        className={isLongName ? 'detail-name-long' : undefined}
                    >
                        {character.name}
                    </h1>
                </div>

                <div className="detail-tags" aria-label="Character attributes">
                    <span>{character.gender}</span>
                    <span>{character.species}</span>
                    <span className={`detail-status-${character.status.toLowerCase()}`}>
                        Status: {character.status}
                    </span>
                </div>

                <dl className="detail-facts">
                    <div>
                        <dt>Type</dt>
                        <dd>{character.type || 'Unknown'}</dd>
                    </div>
                    <div>
                        <dt>Last known location</dt>
                        <dd>{character.location?.name || 'Unknown'}</dd>
                    </div>
                    <div>
                        <dt>Origin</dt>
                        <dd>{character.origin?.name || 'Unknown'}</dd>
                    </div>
                </dl>

                <DetailCombatProfile
                    characterId={character.id}
                    episodeCount={character.episodeCount}
                    gameCard={gameCard}
                />

                <div className="detail-actions">
                    <Link className="btn detail-primary-cta" to={isOwned ? '/deck' : '/packs'}>
                        {isOwned ? 'Manage in Deck' : 'Unlock in Portal Packs'}
                    </Link>
                    <button
                        type="button"
                        className={favButtonClassName}
                        onClick={onToggleFavorite}
                    >
                        <span>{isFav ? 'Favorited' : 'Favorite'}</span>
                        <motion.span
                            key={isFav ? 'fav-on' : 'fav-off'}
                            style={{ display: 'inline-flex', alignItems: 'center' }}
                            initial={false}
                            animate={favAnimate}
                            transition={FAV_TRANSITION}
                        >
                            {isFav ? (
                                <FavoriteIcon size={20} />
                            ) : (
                                <FavoriteBorderIcon size={20} />
                            )}
                        </motion.span>
                    </button>
                </div>
            </motion.div>
        </section>
    )
}
