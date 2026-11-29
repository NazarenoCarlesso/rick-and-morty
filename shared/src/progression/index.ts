export {
    INITIAL_PORTAL_FLUID,
    PORTAL_PACK_COST,
    PORTAL_PACK_SIZE,
    DUPLICATE_CARD_REFUND,
    MATCH_REWARD_WIN,
    MATCH_REWARD_DRAW,
    MATCH_REWARD_LOSS,
    STREAK_BONUS_THRESHOLD,
    STREAK_BONUS_REWARD
} from './constants.js'
export {
    createInitialProfile,
    calculateMatchReward,
    applyMatchResult,
    openPortalPack,
    updateActiveDeck
} from './progression.js'
export type {
    PlayerStats,
    PlayerProfile,
    MatchRewardBreakdown,
    MatchRewardResult,
    OpenPackResult,
    ProgressionAdapter
} from './types.js'
