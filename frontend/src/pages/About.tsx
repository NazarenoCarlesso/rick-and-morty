import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import GitHubIcon from '@mui/icons-material/GitHub'
import StarIcon from '@mui/icons-material/Star'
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
import { adapters } from '../adapters'

const TECH_STACK: { name: string; role: string }[] = [
    {
        name: 'TypeScript (Strict)',
        role: 'End-to-end strict typing across the monorepo — shared domain kernel, Express API, and React UI.'
    },
    {
        name: 'React 18',
        role: 'Component architecture with React Router v7, Motion animations, and CSS Modules.'
    },
    {
        name: 'Redux Toolkit',
        role: 'Predictable client state and async thunks for favorites, progression, and active battles.'
    },
    {
        name: 'Express',
        role: 'Layered REST API (routes, controllers, services, repositories) with centralized error mapping.'
    },
    {
        name: 'Drizzle ORM',
        role: 'Type-safe SQL schema and relational repositories for favorites, player profiles, and matches.'
    },
    {
        name: 'PostgreSQL 16',
        role: 'Relational database backing fullstack persistence with automatic schema push and migrations.'
    },
    {
        name: 'Docker',
        role: 'Containerized local PostgreSQL 16 setup via docker-compose for zero-friction onboarding.'
    },
    {
        name: 'OpenAPI 3.1',
        role: 'Machine-readable REST API contract documenting every endpoint, schema, and domain error.'
    },
    {
        name: 'Vitest',
        role: 'Unit and integration test suites across shared rules (99%+ coverage), backend, and frontend adapters.'
    },
    {
        name: 'GitHub Actions',
        role: 'Automated CI pipeline running typecheck, lint, PostgreSQL integration tests, and static builds.'
    }
]

export default function About() {
    const shouldReduceMotion = useReducedMotion()
    const [activeTech, setActiveTech] = useState(TECH_STACK[0])

    return (
        <main className="r about-page">
            <div className="about-content">
                <header className="about-heading">
                    <p className="about-eyebrow">Across the multiverse</p>
                    <h1>About this universe</h1>
                    <p>
                        A fullstack TypeScript Multiverse Card Battler built on the Rick &amp; Morty
                        API, engineered with clean domain architecture and interactive UI.
                    </p>
                </header>

                <motion.section
                    className="about-cards"
                    aria-label="About the project"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                    <article className="glass h about-card about-card-hud">
                        <span className="about-card-index">01 / THE PROJECT</span>
                        <h2>What is this?</h2>
                        <p>
                            A tactical card battler powered by all 826 characters from the Rick
                            &amp; Morty API — featuring derived combat stats, rarity tiers, species
                            synergies, rotating dimensions, and Portal Booster Packs.
                        </p>
                        <a
                            className="btn g about-action"
                            href="https://rickandmortyapi.com/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <span>Visit the API</span>
                            <span className="about-action-icon" aria-hidden="true">
                                ↗
                            </span>
                        </a>
                    </article>

                    <article className="glass h about-card about-card-hud">
                        <span className="about-card-index">02 / THE CREATOR</span>
                        <h2>Who built it?</h2>
                        <p>
                            I&apos;m Nazareno Carlesso, a full-stack web developer focused on
                            clean architecture, type-safe APIs, and crafting responsive, memorable
                            user interfaces.
                        </p>
                        <a
                            className="btn g about-action"
                            href="https://github.com/NazarenoCarlesso"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <span>Visit my GitHub</span>
                            <GitHubIcon fontSize="small" />
                        </a>
                    </article>

                    <article className="glass h about-card about-card-hud">
                        <span className="about-card-index">03 / THE EVOLUTION</span>
                        <h2>Why build this?</h2>
                        <p>
                            Started as a personal character explorer and evolved into a strict
                            TypeScript monorepo showcasing fullstack engineering, game-domain
                            modeling, and dual static/API execution.
                        </p>
                        <a
                            className="btn about-action"
                            href="https://github.com/NazarenoCarlesso/rick-and-morty"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <span>Explore the repo</span>
                            <StarIcon fontSize="small" />
                        </a>
                    </article>
                </motion.section>

                <motion.section
                    className="about-deep-grid"
                    aria-label="Architecture and gameplay rules"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.3,
                        delay: shouldReduceMotion ? 0 : 0.08,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                >
                    <article className="glass h about-panel about-card-hud">
                        <div className="about-panel-top">
                            <span className="about-card-index">04 / ENGINEERING</span>
                            <span className="about-mode-pill">
                                <span className="about-mode-dot" aria-hidden="true" />
                                {adapters.mode === 'api' ? 'Fullstack API Mode' : 'Static Demo Mode'}
                            </span>
                        </div>
                        <h2>Architecture &amp; Stack</h2>
                        <div className="about-stack-pills">
                            {TECH_STACK.map((tech) => {
                                const isActive = activeTech.name === tech.name
                                return (
                                    <span
                                        key={tech.name}
                                        tabIndex={0}
                                        className={`about-stack-pill${
                                            isActive ? ' about-stack-pill-active' : ''
                                        }`}
                                        onMouseEnter={() => setActiveTech(tech)}
                                        onFocus={() => setActiveTech(tech)}
                                        onClick={() => setActiveTech(tech)}
                                    >
                                        {tech.name}
                                    </span>
                                )
                            })}
                        </div>
                        <div className="about-tech-inspector" aria-live="polite">
                            <motion.div
                                key={activeTech.name}
                                initial={shouldReduceMotion ? false : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
                            >
                                <strong>{activeTech.name}:</strong> {activeTech.role}
                            </motion.div>
                        </div>
                        <ul className="about-highlights">
                            <li>
                                <strong>Shared Domain Kernel:</strong> Pure TypeScript rules engine
                                (`@rick-and-morty/shared`) reused identically by backend and frontend.
                            </li>
                            <li>
                                <strong>Ports &amp; Adapters:</strong> Runs seamlessly as a static
                                demo on Netlify or connected to Express + Drizzle ORM + PostgreSQL 16.
                            </li>
                            <li>
                                <strong>Quality &amp; CI:</strong> Strict typechecking, unit &amp;
                                integration test suites, OpenAPI 3.1 spec, and GitHub Actions CI.
                            </li>
                        </ul>
                    </article>

                    <article className="glass h about-panel about-card-hud">
                        <span className="about-card-index">05 / QUICK RULES</span>
                        <h2>How to Play</h2>
                        <dl className="about-rules-list">
                            <div>
                                <dt className="about-rule-cyan">
                                    Deck ({DECK_SIZE} Cards · {MAX_DECK_COST} Energy)
                                </dt>
                                <dd>
                                    Assemble an {DECK_SIZE}-card squad within {MAX_DECK_COST} Energy.
                                    Match species or origins to unlock passive PWR synergies.
                                </dd>
                            </div>
                            <div>
                                <dt className="about-rule-green">Tactical Traits</dt>
                                <dd>
                                    Every card has a deterministic trait: <strong>Steady</strong>{' '}
                                    (+1 PWR), <strong>Last Breath</strong> (+2 PWR carry-over if
                                    defeated), or <strong>Chaos</strong> (+0..3 random PWR).
                                </dd>
                            </div>
                            <div>
                                <dt className="about-rule-lime">
                                    Arena ({STARTING_HP} HP · {MAX_TURNS} Turns)
                                </dt>
                                <dd>
                                    Outpower your rival each turn to deal direct HP damage. Active
                                    dimensions rotate every {TURNS_PER_DIMENSION} turns with special
                                    modifiers.
                                </dd>
                            </div>
                            <div>
                                <dt className="about-rule-gold">Portal Fluid &amp; Packs</dt>
                                <dd>
                                    Earn Portal Fluid in battle (with win-streak bonuses) and spend{' '}
                                    {PORTAL_PACK_COST} PF to open {PORTAL_PACK_SIZE}-card packs
                                    (duplicates refund +{DUPLICATE_CARD_REFUND} PF).
                                </dd>
                            </div>
                        </dl>
                    </article>
                </motion.section>
            </div>
        </main>
    )
}
