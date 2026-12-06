import type { KeyboardEvent, MouseEvent } from 'react'
import { PORTAL_PACK_COST, PORTAL_PACK_SIZE } from '@rick-and-morty/shared'
import { SparkleStarIcon } from '@/components'
import { interpolate, useTranslation } from '@/i18n'
import { applyTilt3D, cn, resetTilt3D } from '@/utils'

export interface PackCapsuleProps {
    canAfford: boolean
    opening: boolean
    shaking: boolean
    missingPf: number
    onOpen: () => void
    onShakeEnd: () => void
}

export default function PackCapsule({
    canAfford,
    opening,
    shaking,
    missingPf,
    onOpen,
    onShakeEnd
}: PackCapsuleProps) {
    const { t } = useTranslation()
    const capsuleClassName = cn(
        'pack-capsule',
        canAfford && !opening && 'pack-capsule-ready',
        shaking && 'pack-capsule-shake'
    )

    const ariaLabel = canAfford
        ? `Open Portal Pack - Series 1 (${PORTAL_PACK_COST} PF)`
        : `Portal Pack locked — need ${missingPf} more Portal Fluid`

    const handleMouseMove = (event: MouseEvent<HTMLDivElement>): void => {
        applyTilt3D(event, 14)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onOpen()
        }
    }

    return (
        <div
            className={capsuleClassName}
            role="button"
            tabIndex={0}
            aria-label={ariaLabel}
            onMouseMove={handleMouseMove}
            onMouseLeave={resetTilt3D}
            onAnimationEnd={onShakeEnd}
            onClick={onOpen}
            onKeyDown={handleKeyDown}
        >
            <div className="pack-sheen" aria-hidden="true" />

            <div className="pack-capsule-top">
                <span className="pack-series-label">{t.packs.series}</span>
                <span className="pack-cards-label">
                    {interpolate(t.packs.cards, { size: PORTAL_PACK_SIZE })}
                </span>
            </div>

            <div className="pack-vortex-area" aria-hidden="true">
                <div className="pack-ambient-aura" />
                <div className="pack-ring-outer" />
                <div className="pack-core">
                    <div className="pack-ticket-icon">
                        <SparkleStarIcon className="pack-ticket-star" />
                    </div>
                </div>
                <span className="pack-sparkle-dot pack-dot-1" />
                <span className="pack-sparkle-dot pack-dot-2" />
                <span className="pack-sparkle-dot pack-dot-3" />
            </div>

            <div className="pack-titles">
                <div className="pack-title">PORTAL PACK</div>
                <div className="pack-subtitle">{t.packs.edition}</div>
            </div>

            <span className="pack-guaranteed-badge">{t.packs.guaranteed}</span>
        </div>
    )
}
