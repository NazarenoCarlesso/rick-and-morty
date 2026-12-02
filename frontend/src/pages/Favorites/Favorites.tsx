import { Link } from 'react-router'
import { AnimatePresence, m, useReducedMotion, type Transition } from 'motion/react'
import { GameCard, PortalCarousel } from '@/components'
import { useFavoritesVault } from '@/hooks'
import '@/styles/pages/favorites.css'
import FavoritesFilterBar from './FavoritesFilterBar'
import FavoritesHeader from './FavoritesHeader'

const CARD_INITIAL = { opacity: 0, scale: 0.92 } as const
const CARD_ANIMATE = { opacity: 1, scale: 1 } as const
const CARD_EXIT = { opacity: 0, scale: 0.9 } as const
const CARD_EXIT_REDUCED = { opacity: 0 } as const
const EMPTY_INITIAL = { opacity: 0 } as const
const EMPTY_ANIMATE = { opacity: 1 } as const
const EMPTY_EXIT = { opacity: 0 } as const

export default function Favorites() {
    const shouldReduceMotion = Boolean(useReducedMotion())
    const vault = useFavoritesVault()

    const cardTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.2,
        ease: 'easeOut'
    }
    const emptyTransition: Transition = {
        duration: shouldReduceMotion ? 0 : 0.18,
        ease: 'easeOut'
    }

    const emptyMessage =
        vault.totalCount === 0
            ? 'Your Multiverse Vault is empty. Favorite characters from any dossier to pin them here.'
            : 'No favorites match the current filters.'

    return (
        <main className="r favorites-vault-page">
            <div className="favorites-inner favorites-inner-top">
                <FavoritesHeader
                    totalCount={vault.totalCount}
                    vaultStats={vault.vaultStats}
                    topEpisode={vault.topEpisode}
                />

                <FavoritesFilterBar
                    filters={vault.filters}
                    actions={vault.filterActions}
                />
            </div>

            <PortalCarousel ariaLabel="Favorite characters">
                <AnimatePresence initial={false} mode="popLayout">
                    {vault.filteredCards.length > 0 ? (
                        vault.filteredCards.map((card, index) => (
                            <m.div
                                key={card.id}
                                style={{ flex: '0 0 auto' }}
                                initial={shouldReduceMotion ? false : CARD_INITIAL}
                                animate={CARD_ANIMATE}
                                exit={shouldReduceMotion ? CARD_EXIT_REDUCED : CARD_EXIT}
                                transition={cardTransition}
                            >
                                <GameCard
                                    card={card}
                                    positionLabel={`${index + 1}/${vault.filteredCards.length}`}
                                    onAction={() => vault.removeFavorite(card.id)}
                                    actionLabel={`Remove ${card.name} from favorites`}
                                    actionDanger
                                />
                            </m.div>
                        ))
                    ) : (
                        <m.div
                            key="favorites-empty"
                            className="favorites-empty-inline"
                            role="status"
                            initial={shouldReduceMotion ? false : EMPTY_INITIAL}
                            animate={EMPTY_ANIMATE}
                            exit={EMPTY_EXIT}
                            transition={emptyTransition}
                        >
                            <p>{emptyMessage}</p>
                            {vault.totalCount === 0 ? (
                                <Link className="btn" to="/detail/1">
                                    Explore Characters
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    className="btn g"
                                    onClick={vault.filterActions.resetFilters}
                                >
                                    Reset Filters
                                </button>
                            )}
                        </m.div>
                    )}
                </AnimatePresence>
            </PortalCarousel>
        </main>
    )
}
