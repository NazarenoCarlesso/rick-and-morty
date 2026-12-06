import { useParams } from 'react-router'
import { deriveGameCard } from '@rick-and-morty/shared'
import { useCharacterDetail } from '@/hooks'
import { useTranslation } from '@/i18n'
import { toggleFav, useAppDispatch, useAppSelector } from '@/redux'
import '@/styles/pages/detail.css'
import DetailDossier from './DetailDossier'
import DetailPortraitNav from './DetailPortraitNav'

export default function Detail() {
    const { id } = useParams<{ id: string }>()
    const { t } = useTranslation()
    const dispatch = useAppDispatch()
    const { character, error, previousId, nextId } = useCharacterDetail(id)

    const characterId = Number(id)
    const isFav = useAppSelector((state) =>
        state.favorites.items.some((fav) => fav.id === characterId)
    )
    const isOwned = useAppSelector(
        (state) => state.progression.profile?.ownedCardIds.includes(characterId) ?? false
    )

    const gameCard = character ? deriveGameCard(character, character.episodeCount) : null

    const handleToggleFavorite = (): void => {
        if (character) dispatch(toggleFav(character))
    }

    return (
        <main className="r detail-page">
            {error ? (
                <p className="detail-message" role="alert">
                    {error}
                </p>
            ) : !character || !gameCard ? (
                <p className="detail-message" role="status">
                    {t.detail.loading}
                </p>
            ) : (
                <div className="detail-content">
                    <DetailDossier
                        character={character}
                        gameCard={gameCard}
                        isOwned={isOwned}
                        isFav={isFav}
                        onToggleFavorite={handleToggleFavorite}
                    />

                    <DetailPortraitNav
                        characterId={character.id}
                        name={character.name}
                        image={character.image}
                        previousId={previousId}
                        nextId={nextId}
                    />
                </div>
            )}
        </main>
    )
}
