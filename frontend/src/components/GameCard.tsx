import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { CardTrait, GameCard as GameCardType } from '@rick-and-morty/shared'
import { applyTilt3D, cn, getTraitMeta, resetTilt3D } from '@/utils'
import { AddIcon, CloseIcon } from './Icons'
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
    const [imgError, setImgError] = useState(false)
    const traitMeta = getTraitMeta(card.trait)

    useEffect(() => {
        setImgError(false)
    }, [card.image])
    const rarityColorClass =
        card.rarity === 'legendary'
            ? styles.rarityLegendary
            : card.rarity === 'epic'
                ? styles.rarityEpic
                : card.rarity === 'rare'
                    ? styles.rarityRare
                    : styles.rarityCommon

    const rootClasses = cn(
        styles.divContainer,
        styles[card.rarity],
        compact && styles.compact,
        onClick && !playedLabel && styles.clickable,
        selected && styles.selected,
        Boolean(playedLabel) && styles.played,
        glowVariant === 'player' && styles.playerGlow,
        glowVariant === 'opponent' && styles.opponentGlow
    )

    const TraitIcon = traitMeta.Icon
    const traitClassName = TRAIT_STYLE_CLASS[card.trait]

    return (
        <article
            className={rootClasses}
            onMouseMove={playedLabel ? undefined : (event) => applyTilt3D(event, 18)}
            onMouseLeave={resetTilt3D}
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
                                {actionDanger ? <CloseIcon size={14} /> : <AddIcon size={14} />}
                            </button>
                        )}
                    </div>
                </footer>
            </div>
        </article>
    )
}
