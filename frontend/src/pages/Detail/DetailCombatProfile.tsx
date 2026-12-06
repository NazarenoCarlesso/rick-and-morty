import type { GameCard as GameCardType } from '@rick-and-morty/shared'
import { BoltIcon, CrossedSwordsIcon } from '@/components'
import { interpolate, useTranslation } from '@/i18n'
import { getTraitMeta } from '@/utils'

export interface DetailCombatProfileProps {
    characterId: number
    episodeCount: number
    gameCard: GameCardType
}

export default function DetailCombatProfile({
    characterId,
    episodeCount,
    gameCard
}: DetailCombatProfileProps) {
    const { t } = useTranslation()
    const traitMeta = getTraitMeta(gameCard.trait)
    const TraitIcon = traitMeta.Icon
    const cardNumber = String(characterId).padStart(3, '0')

    return (
        <div className="detail-combat-box">
            <div className="detail-combat-header">
                <span className="detail-combat-title">
                    <CrossedSwordsIcon size={14} />
                    <span>{t.detail.combatProfile}</span>
                </span>
                <span className="detail-combat-meta">
                    {interpolate(t.detail.cardMeta, { num: cardNumber, ep: episodeCount })}
                </span>
            </div>

            <div className="detail-combat-grid">
                <div className="detail-stat-tile detail-stat-energy">
                    <span>{t.detail.energyCost}</span>
                    <strong>
                        {gameCard.cost}
                        <BoltIcon className="detail-energy-bolt" />
                    </strong>
                </div>
                <div className="detail-stat-tile detail-stat-power">
                    <span>{t.detail.basePower}</span>
                    <strong>PWR {gameCard.basePower}</strong>
                </div>
                <div className={`detail-stat-tile detail-stat-trait-${gameCard.trait}`}>
                    <span>{t.detail.trait}</span>
                    <strong>{traitMeta.shortName}</strong>
                </div>
            </div>

            <p className={`detail-trait-desc detail-trait-desc-${gameCard.trait}`}>
                <strong className="detail-trait-desc-label">
                    <TraitIcon className="detail-trait-desc-icon" />
                    <span>{interpolate(t.detail.traitSuffix, { name: traitMeta.shortName })}</span>
                </strong>{' '}
                {t.detail.traitDesc[gameCard.trait]}
            </p>
        </div>
    )
}
