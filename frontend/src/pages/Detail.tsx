import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import BoltIcon from '@mui/icons-material/Bolt'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import ShieldIcon from '@mui/icons-material/Shield'
import {
    MAX_CHARACTER_ID,
    deriveGameCard,
    type CharacterDetail
} from '@rick-and-morty/shared'
import { charactersAdapter } from '../adapters'
import { CrossedSwordsIcon, getTraitMeta } from '../components'
import { addFav, deleteFav, useAppDispatch, useAppSelector } from '../redux'

export default function Detail() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const shouldReduceMotion = useReducedMotion()
    const [character, setCharacter] = useState<CharacterDetail | null>(null)
    const [error, setError] = useState('')
    const [isLongName, setIsLongName] = useState(false)
    const nameRef = useRef<HTMLHeadingElement>(null)
    const dispatch = useAppDispatch()
    const isFav = useAppSelector((state) =>
        state.favorites.items.some((fav) => fav.id === Number(id))
    )
    const isOwned = useAppSelector((state) =>
        state.progression.profile?.ownedCardIds.includes(Number(id)) ?? false
    )

    const characterId = Number(id)
    const previousId = characterId <= 1 ? MAX_CHARACTER_ID : characterId - 1
    const nextId = characterId >= MAX_CHARACTER_ID ? 1 : characterId + 1

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
                return
            }
            if (event.key === 'ArrowLeft') {
                navigate(`/detail/${previousId}`)
            } else if (event.key === 'ArrowRight') {
                navigate(`/detail/${nextId}`)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [navigate, previousId, nextId])

    useEffect(() => {
        if (!id) return
        let cancelled = false
        setError('')

        charactersAdapter
            .getDetail(id)
            .then((data) => {
                if (!cancelled) setCharacter(data)
            })
            .catch((fetchError: unknown) => {
                if (!cancelled) {
                    setError(
                        fetchError instanceof Error
                            ? fetchError.message
                            : 'Unable to load character details.'
                    )
                }
            })

        return () => {
            cancelled = true
        }
    }, [id])

    useLayoutEffect(() => {
        const el = nameRef.current
        if (!el) return
        el.classList.remove('detail-name-long')
        setIsLongName(el.scrollHeight > 62)
    }, [character?.name])

    const gameCard = character ? deriveGameCard(character, character.episodeCount) : null
    const traitMeta = gameCard ? getTraitMeta(gameCard.trait) : null
    const TraitIcon =
        gameCard?.trait === 'steady'
            ? ShieldIcon
            : gameCard?.trait === 'last_breath'
                ? LocalFireDepartmentIcon
                : BoltIcon
    const traitShortName =
        gameCard?.trait === 'steady'
            ? 'Steady'
            : gameCard?.trait === 'last_breath'
                ? 'Last Breath'
                : 'Chaos'

    const handleToggleFavorite = (): void => {
        if (!character) return
        if (isFav) {
            dispatch(deleteFav(character.id))
        } else {
            dispatch(
                addFav({
                    id: character.id,
                    name: character.name,
                    image: character.image,
                    species: character.species,
                    gender: character.gender,
                    status: character.status
                })
            )
        }
    }

    return (
        <main className="r detail-page">
            {error ? (
                <p className="detail-message" role="alert">{error}</p>
            ) : !character || !gameCard || !traitMeta ? (
                <p className="detail-message" role="status">Loading character dossier...</p>
            ) : (
                <div className="detail-content">
                    <section className="glass detail-info" aria-labelledby="character-name">
                        <motion.div
                            key={character.id}
                            initial={shouldReduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: 'easeInOut' }}
                        >
                            <div className="detail-header-row">
                                <p className="detail-eyebrow">Character Combat Dossier</p>
                                <span className={`detail-rarity-badge detail-rarity-${gameCard.rarity}`}>
                                    {gameCard.rarity} card
                                </span>
                            </div>
                            <div className="detail-name-slot">
                                <h1
                                    ref={nameRef}
                                    id="character-name"
                                    className={isLongName ? 'detail-name-long' : undefined}
                                >
                                    {character.name}
                                </h1>
                            </div>

                            <div className="detail-tags" aria-label="Character attributes">
                                <span>{character.gender}</span>
                                <span>{character.species}</span>
                                <span
                                    className={`detail-status-${character.status.toLowerCase()}`}
                                >
                                    Status: {character.status}
                                </span>
                            </div>

                            <dl className="detail-facts">
                                <div>
                                    <dt>Type</dt>
                                    <dd>{character.type || 'Unknown'}</dd>
                                </div>
                                <div>
                                    <dt>Last known location</dt>
                                    <dd>{character.location?.name || 'Unknown'}</dd>
                                </div>
                                <div>
                                    <dt>Origin</dt>
                                    <dd>{character.origin?.name || 'Unknown'}</dd>
                                </div>
                            </dl>

                            <div className="detail-combat-box">
                                <div className="detail-combat-header">
                                    <span className="detail-combat-title">
                                        <CrossedSwordsIcon size={14} />
                                        <span>Combat Profile</span>
                                    </span>
                                    <span className="detail-combat-meta">
                                        Card #{String(character.id).padStart(3, '0')} · {character.episodeCount} Ep
                                    </span>
                                </div>
                                <div className="detail-combat-grid">
                                    <div className="detail-stat-tile detail-stat-energy">
                                        <span>Energy Cost</span>
                                        <strong>
                                            {gameCard.cost}
                                            <BoltIcon className="detail-energy-bolt" />
                                        </strong>
                                    </div>
                                    <div className="detail-stat-tile detail-stat-power">
                                        <span>Base Power</span>
                                        <strong>PWR {gameCard.basePower}</strong>
                                    </div>
                                    <div className={`detail-stat-tile detail-stat-trait-${gameCard.trait}`}>
                                        <span>Trait</span>
                                        <strong>{traitShortName}</strong>
                                    </div>
                                </div>
                                <p className={`detail-trait-desc detail-trait-desc-${gameCard.trait}`}>
                                    <strong className="detail-trait-desc-label">
                                        <TraitIcon className="detail-trait-desc-icon" />
                                        <span>{traitShortName} Trait:</span>
                                    </strong>{' '}
                                    {traitMeta.description}
                                </p>
                            </div>

                            <div className="detail-actions">
                                <Link className="btn detail-primary-cta" to={isOwned ? '/deck' : '/packs'}>
                                    {isOwned ? 'Manage in Deck' : 'Unlock in Portal Packs'}
                                </Link>
                                <button
                                    type="button"
                                    className={`btn g detail-fav-btn${isFav ? ' detail-fav-active' : ''}`}
                                    onClick={handleToggleFavorite}
                                >
                                    <span>{isFav ? 'Favorited' : 'Favorite'}</span>
                                    <motion.span
                                        key={isFav ? 'fav-on' : 'fav-off'}
                                        style={{ display: 'inline-flex', alignItems: 'center' }}
                                        initial={false}
                                        animate={
                                            !shouldReduceMotion && isFav
                                                ? { scale: [1, 1.32, 1] }
                                                : { scale: 1 }
                                        }
                                        transition={{ duration: 0.24, ease: 'easeOut' }}
                                    >
                                        {isFav ? (
                                            <FavoriteIcon fontSize="small" />
                                        ) : (
                                            <FavoriteBorderIcon fontSize="small" />
                                        )}
                                    </motion.span>
                                </button>
                            </div>
                        </motion.div>
                    </section>

                    <div className="detail-portrait-nav">
                        <Link
                            className="detail-step detail-step-prev"
                            to={`/detail/${previousId}`}
                            aria-label="Previous character"
                            title="Previous character (←)"
                        >
                            <ChevronLeftIcon />
                        </Link>
                        <div className="detail-portrait-frame">
                            <span className="detail-portal-glow" />
                            <span className="detail-portal-outer" />
                            <span className="detail-portal-core">
                                <motion.img
                                    key={character.id}
                                    src={character.image}
                                    alt={`${character.name} portrait`}
                                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: 'easeOut' }}
                                />
                            </span>
                            <span className="detail-portal-rim" />
                        </div>
                        <Link
                            className="detail-step detail-step-next"
                            to={`/detail/${nextId}`}
                            aria-label="Next character"
                            title="Next character (→)"
                        >
                            <ChevronRightIcon />
                        </Link>
                    </div>
                </div>
            )}
        </main>
    )
}
