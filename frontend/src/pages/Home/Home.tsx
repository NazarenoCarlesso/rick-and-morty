import { Link } from 'react-router'
import { m, useReducedMotion, type Variants } from 'motion/react'
import { DECK_SIZE, PORTAL_PACK_COST } from '@rick-and-morty/shared'
import { BoosterPackIcon, CrossedSwordsIcon, FeatureCard, StyleIcon } from '@/components'
import { useTranslation } from '@/i18n'
import { useAppSelector } from '@/redux'
import '@/styles/pages/home.css'
import HomeHero from './HomeHero'
import { getHomeModeCards, type HomeModeIcon } from './homeData'

const CARD_LIST_VARIANTS: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
    }
}

function renderModeIcon(icon: HomeModeIcon) {
    switch (icon) {
        case 'battle':
            return <CrossedSwordsIcon />
        case 'deck':
            return <StyleIcon size={20} />
        case 'packs':
            return <BoosterPackIcon />
    }
}

export default function Home() {
    const { t } = useTranslation()
    const shouldReduceMotion = useReducedMotion()
    const profile = useAppSelector((state) => state.progression.profile)

    const deckCount = profile?.activeDeckIds.length ?? DECK_SIZE
    const ownedCount = profile?.ownedCardIds.length ?? DECK_SIZE
    const portalFluid = profile?.portalFluid ?? PORTAL_PACK_COST
    const packsReady = Math.floor(portalFluid / PORTAL_PACK_COST)

    const modeCards = getHomeModeCards({ deckCount, ownedCount, portalFluid, packsReady }, t)

    return (
        <main className="r home-page">
            <div className="home-content">
                <HomeHero />

                <m.section
                    className="home-cards"
                    aria-label="Multiverse Card Battler modes"
                    variants={CARD_LIST_VARIANTS}
                    initial={shouldReduceMotion ? false : 'hidden'}
                    animate="visible"
                >
                    {modeCards.map((card) => (
                        <FeatureCard
                            key={card.id}
                            className="home-card"
                            hoverable
                            leading={
                                <span className="home-card-icon" aria-hidden="true">
                                    {renderModeIcon(card.icon)}
                                </span>
                            }
                            badge={card.badge}
                            badgeVariant={card.badgeVariant}
                            title={card.title}
                            description={card.description}
                            meta={card.meta}
                            action={
                                <Link className="btn home-card-button" to={card.ctaTo}>
                                    {card.ctaLabel}
                                </Link>
                            }
                        />
                    ))}
                </m.section>
            </div>
        </main>
    )
}
