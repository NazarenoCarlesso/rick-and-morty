import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import {
    MAX_CHARACTER_ID,
    deriveGameCard,
    type CharacterDetail
} from '@rick-and-morty/shared'
import { charactersAdapter } from '../adapters'
import { getTraitMeta } from '../components'
import { addFav, deleteFav, useAppDispatch, useAppSelector } from '../redux'

export default function Detail() {
    const { id } = useParams<{ id: string }>()
    const [character, setCharacter] = useState<CharacterDetail | null>(null)
    const [error, setError] = useState('')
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
        if (!id) return
        let cancelled = false
        setCharacter(null)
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

    const gameCard = character ? deriveGameCard(character, character.episodeCount) : null
    const traitMeta = gameCard ? getTraitMeta(gameCard.trait) : null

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
            <div className="portal detail-background-portal" aria-hidden="true" />

            {error ? (
                <p className="detail-message" role="alert">{error}</p>
            ) : !character || !gameCard || !traitMeta ? (
                <p className="detail-message" role="status">Loading character dossier...</p>
            ) : (
                <div className="detail-content">
                    <section className="glass detail-info" aria-labelledby="character-name">
                        <div className="detail-header-row">
                            <p className="detail-eyebrow">Character Combat Dossier</p>
                            <span className="detail-rarity-badge">{gameCard.rarity} card</span>
                        </div>
                        <h1 id="character-name">{character.name}</h1>

                        <div className="detail-tags" aria-label="Character attributes">
                            <span>{character.gender}</span>
                            <span>{character.species}</span>
                            <span>Status: {character.status}</span>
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
                                <span>Combat Profile</span>
                                <span>
                                    Card #{String(character.id).padStart(3, '0')} · {character.episodeCount} Ep
                                </span>
                            </div>
                            <div className="detail-combat-grid">
                                <div className="detail-stat-tile">
                                    <span>Energy Cost</span>
                                    <strong>{gameCard.cost}</strong>
                                </div>
                                <div className="detail-stat-tile">
                                    <span>Base Power</span>
                                    <strong>PWR {gameCard.basePower}</strong>
                                </div>
                                <div className="detail-stat-tile">
                                    <span>Trait</span>
                                    <strong>{traitMeta.label}</strong>
                                </div>
                            </div>
                            <p className="detail-trait-desc">{traitMeta.description}</p>
                        </div>

                        <div className="detail-actions">
                            <button
                                type="button"
                                className={isFav ? 'btn' : 'btn g'}
                                onClick={handleToggleFavorite}
                            >
                                {isFav ? (
                                    <FavoriteIcon fontSize="small" style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                ) : (
                                    <FavoriteBorderIcon fontSize="small" style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                )}
                                {isFav ? 'Favorited' : 'Favorite'}
                            </button>
                            <Link className="btn g" to={isOwned ? '/deck' : '/packs'}>
                                {isOwned ? 'Manage in Deck' : 'Unlock in Portal Packs'}
                            </Link>
                        </div>
                    </section>

                    <div className="detail-portrait-nav">
                        <Link className="btn g detail-step" to={`/detail/${previousId}`} aria-label="Previous character">
                            ‹
                        </Link>
                        <div className="detail-portrait-frame">
                            <span className="detail-portal-glow" />
                            <span className="detail-portal-outer" />
                            <span className="detail-portal-core">
                                <img src={character.image} alt={`${character.name} portrait`} />
                            </span>
                            <span className="detail-portal-rim" />
                        </div>
                        <Link className="btn g detail-step" to={`/detail/${nextId}`} aria-label="Next character">
                            ›
                        </Link>
                    </div>
                </div>
            )}
        </main>
    )
}
