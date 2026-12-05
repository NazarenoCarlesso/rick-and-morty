export {
    STARTING_HP,
    MAX_TURNS,
    TURNS_PER_DIMENSION,
    DIMENSIONS_PER_MATCH,
    LAST_BREATH_BONUS,
    STEADY_BONUS,
    DIMENSIONS
} from './constants.js'
export {
    getDimensionBonus,
    getTraitBonus,
    calculateCardPower,
    selectMatchDimensions,
    getActiveDimension,
    getNextDimension,
    createMatch,
    chooseAiCard,
    playTurn,
    surrenderMatch
} from './battle.js'
export type {
    MatchWinner,
    MatchStatus,
    MatchEndReason,
    DimensionEffectId,
    RandomFn,
    Dimension,
    PowerBreakdown,
    TurnResult,
    MatchState,
    CreateMatchInput,
    CustomOpponentChallenge,
    PlayTurnOutput,
    BattleAdapter
} from './types.js'
