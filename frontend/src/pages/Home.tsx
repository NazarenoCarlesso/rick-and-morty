import { Link } from 'react-router'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import StyleIcon from '@mui/icons-material/Style'
import {
    DECK_SIZE,
    MAX_DECK_COST,
    MAX_TURNS,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    STARTING_HP
} from '@rick-and-morty/shared'
import { BoosterPackIcon, CrossedSwordsIcon, Search } from '../components'
import { useAppSelector } from '../redux'

const cardListVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
    }
}

export interface HomeProps {
    onSearch: (character: number | string) => Promise<boolean>
}

export default function Home({ onSearch }: HomeProps) {
    const shouldReduceMotion = useReducedMotion()
    const profile = useAppSelector((state) => state.progression.profile)

    const deckCount = profile?.activeDeckIds.length ?? DECK_SIZE
    const ownedCount = profile?.ownedCardIds.length ?? DECK_SIZE
    const portalFluid = profile?.portalFluid ?? PORTAL_PACK_COST
    const packsReady = Math.floor(portalFluid / PORTAL_PACK_COST)

    return (
        <main className="r home-page">
            <div className="home-content">
                <Search onSearch={onSearch} />

                <motion.section
                    className="home-cards"
                    aria-label="Multiverse Card Battler modes"
                    variants={cardListVariants}
                    initial={shouldReduceMotion ? false : 'hidden'}
                    animate="visible"
                >
                    <motion.article
                        className="glass h home-card"
                        whileHover={
                            shouldReduceMotion
                                ? undefined
                                : { y: -6, transition: { duration: 0.2, ease: 'easeOut' } }
                        }
                    >
                        <div className="home-card-top">
                            <span className="home-card-icon" aria-hidden="true">
                                <CrossedSwordsIcon />
                            </span>
                            <span className="home-card-badge home-card-badge-danger">
                                {STARTING_HP} HP · {MAX_TURNS} TURNS
                            </span>
                        </div>
                        <h2>Multiverse Arena</h2>
                        <p>
                            Clash across rotating dimensions. Deal direct HP damage using species
                            synergies, origin bonds, and tactical traits.
                        </p>
                        <div className="home-card-footer">
                            <span className="home-card-meta">3 Rival Presets</span>
                            <Link className="btn home-card-button" to="/battle">
                                Enter Arena
                            </Link>
                        </div>
                    </motion.article>

                    <motion.article
                        className="glass h home-card"
                        whileHover={
                            shouldReduceMotion
                                ? undefined
                                : { y: -6, transition: { duration: 0.2, ease: 'easeOut' } }
                        }
                    >
                        <div className="home-card-top">
                            <span className="home-card-icon" aria-hidden="true">
                                <StyleIcon fontSize="small" />
                            </span>
                            <span className="home-card-badge">
                                {deckCount}/{DECK_SIZE} CARDS · {MAX_DECK_COST} MAX ENERGY
                            </span>
                        </div>
                        <h2>Deck Architect</h2>
                        <p>
                            Build an {DECK_SIZE}-card squad within a {MAX_DECK_COST} Energy budget.
                            Balance Legendary power with low-cost counters.
                        </p>
                        <div className="home-card-footer">
                            <span className="home-card-meta">{ownedCount} Owned Cards</span>
                            <Link className="btn home-card-button" to="/deck">
                                Build Deck
                            </Link>
                        </div>
                    </motion.article>

                    <motion.article
                        className="glass h home-card"
                        whileHover={
                            shouldReduceMotion
                                ? undefined
                                : { y: -6, transition: { duration: 0.2, ease: 'easeOut' } }
                        }
                    >
                        <div className="home-card-top">
                            <span className="home-card-icon" aria-hidden="true">
                                <BoosterPackIcon />
                            </span>
                            <span className="home-card-badge home-card-badge-gold">
                                {PORTAL_PACK_COST} PF · {PORTAL_PACK_SIZE} CARDS
                            </span>
                        </div>
                        <h2>Portal Packs</h2>
                        <p>
                            Crack open interdimensional packs of {PORTAL_PACK_SIZE} cards with 1
                            guaranteed featured character. Earn Portal Fluid in battle.
                        </p>
                        <div className="home-card-footer">
                            <span className="home-card-meta">
                                {packsReady > 0
                                    ? `${packsReady} Pack${packsReady > 1 ? 's' : ''} Ready`
                                    : `${portalFluid} / ${PORTAL_PACK_COST} PF`}
                            </span>
                            <Link className="btn home-card-button" to="/packs">
                                Open Packs
                            </Link>
                        </div>
                    </motion.article>
                </motion.section>
            </div>
        </main>
    )
}
