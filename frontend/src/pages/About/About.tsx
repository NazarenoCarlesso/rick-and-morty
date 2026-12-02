import { m, useReducedMotion, type Transition } from 'motion/react'
import { GitHubIcon, NorthEastIcon, PageHeader, StarIcon } from '@/components'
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
    const shouldReduceMotion = useReducedMotion()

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
                    eyebrow="Across the multiverse"
                    title="About this universe"
                    subtitle="A fullstack TypeScript Multiverse Card Battler built on the Rick & Morty API, engineered with clean domain architecture and interactive UI."
                />

                <m.section
                    className="about-cards"
                    aria-label="About the project"
                    initial={overviewInitial}
                    animate={SECTION_ANIMATE}
                    transition={overviewTransition}
                >
                    {OVERVIEW_CARDS.map((card) => (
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
                        indexLabel="05 / QUICK RULES"
                        title="How to Play"
                        variant="panel"
                    >
                        <dl className="about-rules-list">
                            {QUICK_RULES.map((rule) => (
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
