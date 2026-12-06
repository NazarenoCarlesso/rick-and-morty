import { m, useReducedMotion, type Transition } from 'motion/react'
import {
    DECK_SIZE,
    DUPLICATE_CARD_REFUND,
    MAX_DECK_COST,
    MAX_TURNS,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    STARTING_HP,
    TURNS_PER_DIMENSION
} from '@rick-and-morty/shared'
import { GitHubIcon, NorthEastIcon, PageHeader, StarIcon } from '@/components'
import { interpolate, useTranslation } from '@/i18n'
import { cn } from '@/utils'
import '@/styles/pages/about.css'
import AboutHudCard from './AboutHudCard'
import ArchitecturePanel from './ArchitecturePanel'
import { OVERVIEW_CARDS, QUICK_RULES, type OverviewActionIcon } from './aboutData'

const SECTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const OVERVIEW_INITIAL = { opacity: 0, y: 16 } as const
const DEEP_GRID_INITIAL = { opacity: 0, y: 18 } as const
const SECTION_ANIMATE = { opacity: 1, y: 0 } as const

function renderActionIcon(icon: OverviewActionIcon) {
    switch (icon) {
        case 'github':
            return <GitHubIcon size={20} />
        case 'star':
            return <StarIcon size={20} />
        case 'external':
            return <NorthEastIcon size={18} />
    }
}

export default function About() {
    const { t } = useTranslation()
    const shouldReduceMotion = useReducedMotion()

    const overviewCards = [
        {
            ...OVERVIEW_CARDS[0],
            indexLabel: t.about.card1Index,
            title: t.about.card1Title,
            description: t.about.card1Desc,
            action: { ...OVERVIEW_CARDS[0].action, label: t.about.card1Cta }
        },
        {
            ...OVERVIEW_CARDS[1],
            indexLabel: t.about.card2Index,
            title: t.about.card2Title,
            description: t.about.card2Desc,
            action: { ...OVERVIEW_CARDS[1].action, label: t.about.card2Cta }
        },
        {
            ...OVERVIEW_CARDS[2],
            indexLabel: t.about.card3Index,
            title: t.about.card3Title,
            description: t.about.card3Desc,
            action: { ...OVERVIEW_CARDS[2].action, label: t.about.card3Cta }
        }
    ]

    const quickRules = [
        {
            ...QUICK_RULES[0],
            title: interpolate(t.about.rule1Title, { deckSize: DECK_SIZE, maxCost: MAX_DECK_COST }),
            description: interpolate(t.about.rule1Desc, {
                deckSize: DECK_SIZE,
                maxCost: MAX_DECK_COST
            })
        },
        {
            ...QUICK_RULES[1],
            title: t.about.rule2Title,
            description: t.about.rule2Desc
        },
        {
            ...QUICK_RULES[2],
            title: interpolate(t.about.rule3Title, { hp: STARTING_HP, turns: MAX_TURNS }),
            description: interpolate(t.about.rule3Desc, { dimTurns: TURNS_PER_DIMENSION })
        },
        {
            ...QUICK_RULES[3],
            title: t.about.rule4Title,
            description: interpolate(t.about.rule4Desc, {
                cost: PORTAL_PACK_COST,
                size: PORTAL_PACK_SIZE,
                refund: DUPLICATE_CARD_REFUND
            })
        }
    ]

    const overviewInitial = shouldReduceMotion ? false : OVERVIEW_INITIAL
    const overviewTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.28,
        ease: SECTION_EASE
    }

    const deepGridInitial = shouldReduceMotion ? false : DEEP_GRID_INITIAL
    const deepGridTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.3,
        delay: shouldReduceMotion ? 0 : 0.08,
        ease: SECTION_EASE
    }

    return (
        <main className="r about-page">
            <div className="about-content">
                <PageHeader
                    className="about-heading"
                    eyebrow={t.about.eyebrow}
                    title={t.about.title}
                    subtitle={t.about.subtitle}
                />

                <m.section
                    className="about-cards"
                    aria-label="About the project"
                    initial={overviewInitial}
                    animate={SECTION_ANIMATE}
                    transition={overviewTransition}
                >
                    {overviewCards.map((card) => (
                        <AboutHudCard
                            key={card.indexLabel}
                            indexLabel={card.indexLabel}
                            title={card.title}
                        >
                            <p>{card.description}</p>
                            <a
                                className={cn('btn about-action', !card.action.primary && 'g')}
                                href={card.action.href}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <span>{card.action.label}</span>
                                {renderActionIcon(card.action.icon)}
                            </a>
                        </AboutHudCard>
                    ))}
                </m.section>

                <m.section
                    className="about-deep-grid"
                    aria-label="Architecture and gameplay rules"
                    initial={deepGridInitial}
                    animate={SECTION_ANIMATE}
                    transition={deepGridTransition}
                >
                    <ArchitecturePanel />

                    <AboutHudCard
                        indexLabel={t.about.rulesIndex}
                        title={t.about.rulesTitle}
                        variant="panel"
                    >
                        <dl className="about-rules-list">
                            {quickRules.map((rule) => (
                                <div key={rule.title}>
                                    <dt className={rule.accentClass}>{rule.title}</dt>
                                    <dd>{rule.description}</dd>
                                </div>
                            ))}
                        </dl>
                    </AboutHudCard>
                </m.section>
            </div>
        </main>
    )
}
