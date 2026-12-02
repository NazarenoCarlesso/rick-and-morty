import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import type { CardTrait, GameCard as GameCardType } from '@rick-and-morty/shared'
import { getTraitMeta } from '../utils/traits'
import styles from './GameCard.module.css'

export interface GameCardProps {
    card: GameCardType
    compact?: boolean
    selected?: boolean
    playedLabel?: string
    ribbon?: { label: string; variant: 'new' | 'dup' }
    glowVariant?: 'player' | 'opponent'
    positionLabel?: string
    onClick?: () => void
    onAction?: () => void
    actionLabel?: string
    actionDanger?: boolean
    linkToDetail?: boolean
}

const TRAIT_STYLE_CLASS: Record<CardTrait, string> = {
    steady: styles.traitSteady,
    last_breath: styles.traitLastBreath,
    chaos: styles.traitChaos
}

export default function GameCard({
    card,
    compact = false,
    selected = false,
    playedLabel,
    ribbon,
    glowVariant,
    positionLabel,
    onClick,
    onAction,
    actionLabel,
    actionDanger = false,
    linkToDetail = true
}: GameCardProps) {
    const cardRef = useRef<HTMLElement>(null)
    const [imgError, setImgError] = useState(false)
    const traitMeta = getTraitMeta(card.trait)

    useEffect(() => {
        setImgError(false)
    }, [card.image])

    const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
        if (playedLabel || !cardRef.current) return
        const rect = cardRef.current.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return

        const x = (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height
        const rotateX = ((0.5 - y) * 18).toFixed(2)
        const rotateY = ((x - 0.5) * 18).toFixed(2)

        cardRef.current.style.setProperty('--rx', `${rotateX}deg`)
        cardRef.current.style.setProperty('--ry', `${rotateY}deg`)
        cardRef.current.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
        cardRef.current.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }

    const handleMouseLeave = () => {
        if (!cardRef.current) return
        cardRef.current.style.setProperty('--rx', '0deg')
        cardRef.current.style.setProperty('--ry', '0deg')
        cardRef.current.style.setProperty('--mx', '50%')
        cardRef.current.style.setProperty('--my', '50%')
    }
    const rarityColorClass =
        card.rarity === 'legendary'
            ? styles.rarityLegendary
            : card.rarity === 'epic'
                ? styles.rarityEpic
                : card.rarity === 'rare'
                    ? styles.rarityRare
                    : styles.rarityCommon

    const rootClasses = [
        styles.divContainer,
        styles[card.rarity],
        compact ? styles.compact : '',
        onClick && !playedLabel ? styles.clickable : '',
        selected ? styles.selected : '',
        playedLabel ? styles.played : '',
        glowVariant === 'player' ? styles.playerGlow : '',
        glowVariant === 'opponent' ? styles.opponentGlow : ''
    ]
        .filter(Boolean)
        .join(' ')

    const TraitIcon = traitMeta.Icon
    const traitClassName = TRAIT_STYLE_CLASS[card.trait]

    return (
        <article
            ref={cardRef}
            className={rootClasses}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={playedLabel ? undefined : onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick && !playedLabel ? 0 : undefined}
            onKeyDown={
                onClick && !playedLabel
                    ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              onClick()
                          }
                      }
                    : undefined
            }
        >
            {ribbon && (
                <span
                    className={`${styles.badgeRibbon} ${
                        ribbon.variant === 'new' ? styles.badgeNew : styles.badgeDup
                    }`}
                >
                    {ribbon.label}
                </span>
            )}

            <div className={styles.card}>
                <header className={styles.cardHeader}>
                    <span className={styles.costOrb} title={`Energy Cost: ${card.cost}`}>
                        {card.cost}
                    </span>

                    {linkToDetail ? (
                        <Link
                            className={styles.name}
                            to={`/detail/${card.id}`}
                            title={card.name}
                            onClick={(event) => event.stopPropagation()}
                        >
                            {card.name}
                        </Link>
                    ) : (
                        <span className={styles.name} title={card.name}>
                            {card.name}
                        </span>
                    )}

                    <span className={styles.pwrBadge}>PWR {card.basePower}</span>
                </header>

                <div className={styles.character}>
                    {!imgError && card.image ? (
                        <img
                            src={card.image}
                            alt={card.name}
                            loading="lazy"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div className={styles.portraitFallback} role="img" aria-label={card.name}>
                            <span className={styles.fallbackName}>{card.name}</span>
                        </div>
                    )}
                    {playedLabel && <div className={styles.playedOverlay}>{playedLabel}</div>}
                </div>

                <div className={styles.metaRow}>
                    <span
                        className={`${styles.traitPill} ${traitClassName}`}
                        title={traitMeta.description}
                    >
                        <TraitIcon className={styles.traitIcon} />
                        {traitMeta.label}
                    </span>
                    <span className={`${styles.rarityText} ${rarityColorClass}`}>{card.rarity}</span>
                </div>

                <footer className={styles.cardFooter}>
                    <span className={styles.origin} title={card.originName}>
                        {card.originName !== 'unknown' ? card.originName : card.species}
                    </span>
                    <div className={styles.actions}>
                        {positionLabel && <span>{positionLabel}</span>}
                        {onAction && actionLabel && (
                            <button
                                type="button"
                                className={`${styles.iconBtn} ${actionDanger ? styles.iconBtnDanger : ''}`}
                                onClick={(event) => {
                                    event.stopPropagation()
                                    onAction()
                                }}
                                aria-label={actionLabel}
                                title={actionLabel}
                            >
                                {actionDanger ? '×' : '+'}
                            </button>
                        )}
                    </div>
                </footer>
            </div>
        </article>
    )
}
