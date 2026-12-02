export { DECK_SIZE, MAX_DECK_COST } from './constants.js'
export { STARTER_DECK_IDS, FEATURED_CARD_IDS, OPPONENT_PRESETS } from './presets.js'
export {
    autoOptimizeDeck,
    validateDeck,
    validateDeckOwnership,
    calculateSynergies,
    getCardSynergyBonus
} from './deck.js'
export type { Synergy, DeckValidationResult, OpponentPreset } from './types.js'
