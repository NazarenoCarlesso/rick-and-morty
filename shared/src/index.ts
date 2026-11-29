export {
    DEFAULT_FAVORITES_FILTER,
    normalizeFavorite,
    hasFavorite,
    filterAndSortFavorites
} from './favorites.js'

export type {
    Favorite,
    FavoriteInput,
    FavoritesOrder,
    FavoritesFilter,
    FavoritesAdapter
} from './favorites.js'

export {
    MAX_CHARACTER_ID,
    isValidCharacterId,
    toCharacter,
    toCharacterDetail
} from './characters.js'

export type {
    CharacterLocationRef,
    Character,
    CharacterDetail,
    CharactersAdapter
} from './characters.js'
