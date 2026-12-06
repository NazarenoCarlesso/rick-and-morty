import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { m, useReducedMotion, type Transition } from 'motion/react'
import type { CharacterDetail, GameCard as GameCardType } from '@rick-and-morty/shared'
import { FavoriteBorderIcon, FavoriteIcon } from '@/components'
import { interpolate, useTranslation } from '@/i18n'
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
    const { t } = useTranslation()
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
            <m.div
                key={character.id}
                initial={shouldReduceMotion ? false : DOSSIER_INITIAL}
                animate={DOSSIER_ANIMATE}
                transition={dossierTransition}
            >
                <div className="detail-header-row">
                    <p className="detail-eyebrow">{t.detail.eyebrow}</p>
                    <span className={`detail-rarity-badge detail-rarity-${gameCard.rarity}`}>
                        {interpolate(t.detail.rarityCard, { rarity: gameCard.rarity })}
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
                        {t.detail.statusPrefix} {character.status}
                    </span>
                </div>

                <dl className="detail-facts">
                    <div>
                        <dt>{t.detail.type}</dt>
                        <dd>{character.type || t.detail.unknown}</dd>
                    </div>
                    <div>
                        <dt>{t.detail.lastKnownLocation}</dt>
                        <dd>{character.location?.name || t.detail.unknown}</dd>
                    </div>
                    <div>
                        <dt>{t.detail.origin}</dt>
                        <dd>{character.origin?.name || t.detail.unknown}</dd>
                    </div>
                </dl>

                <DetailCombatProfile
                    characterId={character.id}
                    episodeCount={character.episodeCount}
                    gameCard={gameCard}
                />

                <div className="detail-actions">
                    <Link className="btn detail-primary-cta" to={isOwned ? '/deck' : '/packs'}>
                        {isOwned ? t.detail.manageInDeck : t.detail.unlockInPacks}
                    </Link>
                    <button
                        type="button"
                        className={favButtonClassName}
                        onClick={onToggleFavorite}
                    >
                        <span>{isFav ? t.detail.favorited : t.detail.favorite}</span>
                        <m.span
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
                        </m.span>
                    </button>
                </div>
            </m.div>
        </section>
    )
}
