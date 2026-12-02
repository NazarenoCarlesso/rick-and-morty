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

export type OverviewActionIcon = 'external' | 'github' | 'star'

export interface OverviewCardItem {
    indexLabel: string
    title: string
    description: string
    action: {
        label: string
        href: string
        primary?: boolean
        icon: OverviewActionIcon
    }
}

export interface TechItem {
    name: string
    role: string
}

export interface EngineeringHighlight {
    label: string
    detail: string
}

export interface QuickRuleItem {
    title: string
    accentClass: string
    description: string
}

export const OVERVIEW_CARDS: OverviewCardItem[] = [
    {
        indexLabel: '01 / THE PROJECT',
        title: 'What is this?',
        description:
            'A tactical card battler powered by all 826 characters from the Rick & Morty API — featuring derived combat stats, rarity tiers, species synergies, rotating dimensions, and Portal Booster Packs.',
        action: {
            label: 'Visit the API',
            href: 'https://rickandmortyapi.com/',
            icon: 'external'
        }
    },
    {
        indexLabel: '02 / THE CREATOR',
        title: 'Who built it?',
        description:
            "I'm Nazareno Carlesso, a full-stack web developer focused on clean architecture, type-safe APIs, and crafting responsive, memorable user interfaces.",
        action: {
            label: 'Visit my GitHub',
            href: 'https://github.com/NazarenoCarlesso',
            icon: 'github'
        }
    },
    {
        indexLabel: '03 / THE EVOLUTION',
        title: 'Why build this?',
        description:
            'Started as a personal character explorer and evolved into a strict TypeScript monorepo showcasing fullstack engineering, game-domain modeling, and dual static/API execution.',
        action: {
            label: 'Explore the repo',
            href: 'https://github.com/NazarenoCarlesso/rick-and-morty',
            primary: true,
            icon: 'star'
        }
    }
]

export const TECH_STACK: TechItem[] = [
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

export const ENGINEERING_HIGHLIGHTS: EngineeringHighlight[] = [
    {
        label: 'Shared Domain Kernel:',
        detail: 'Pure TypeScript rules engine (`@rick-and-morty/shared`) reused identically by backend and frontend.'
    },
    {
        label: 'Ports & Adapters:',
        detail: 'Runs seamlessly as a static demo on Netlify or connected to Express + Drizzle ORM + PostgreSQL 16.'
    },
    {
        label: 'Quality & CI:',
        detail: 'Strict typechecking, unit & integration test suites, OpenAPI 3.1 spec, and GitHub Actions CI.'
    }
]

export const QUICK_RULES: QuickRuleItem[] = [
    {
        title: `Deck (${DECK_SIZE} Cards · ${MAX_DECK_COST} Energy)`,
        accentClass: 'about-rule-cyan',
        description: `Assemble an ${DECK_SIZE}-card squad within ${MAX_DECK_COST} Energy. Match species or origins to unlock passive PWR synergies.`
    },
    {
        title: 'Tactical Traits',
        accentClass: 'about-rule-green',
        description:
            'Every card has a deterministic trait: Steady (+1 PWR), Last Breath (+2 PWR carry-over if defeated), or Chaos (+0..3 random PWR).'
    },
    {
        title: `Arena (${STARTING_HP} HP · ${MAX_TURNS} Turns)`,
        accentClass: 'about-rule-lime',
        description: `Outpower your rival each turn to deal direct HP damage. Active dimensions rotate every ${TURNS_PER_DIMENSION} turns with special modifiers.`
    },
    {
        title: 'Portal Fluid & Packs',
        accentClass: 'about-rule-gold',
        description: `Earn Portal Fluid in battle (with win-streak bonuses) and spend ${PORTAL_PACK_COST} PF to open ${PORTAL_PACK_SIZE}-card packs (duplicates refund +${DUPLICATE_CARD_REFUND} PF).`
    }
]
