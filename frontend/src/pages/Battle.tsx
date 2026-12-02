import { useEffect } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import ScrollContainer from 'react-indiana-drag-scroll'
import BoltIcon from '@mui/icons-material/Bolt'
import FlagIcon from '@mui/icons-material/Flag'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import PersonIcon from '@mui/icons-material/Person'
import PublicIcon from '@mui/icons-material/Public'
import ReplayIcon from '@mui/icons-material/Replay'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import {
    MAX_TURNS,
    OPPONENT_PRESETS,
    STARTING_HP,
    TURNS_PER_DIMENSION,
    calculateMatchReward,
    getActiveDimension,
    getNextDimension,
    type PowerBreakdown
} from '@rick-and-morty/shared'
import { CrossedSwordsIcon, GameCard } from '../components'
import {
    fetchProfile,
    playBattleTurn,
    resetBattle,
    startBattleMatch,
    surrenderBattleMatch,
    useAppDispatch,
    useAppSelector
} from '../redux'

const PUBLIC_API_URL = import.meta.env.VITE_RICK_AND_MORTY_API_URL || 'https://rickandmortyapi.com'
const WIN_REWARD_PF = calculateMatchReward('player', 0).baseReward

function formatBreakdown(b: PowerBreakdown): string {
    const parts = [`Base ${b.basePower}`]
    if (b.dimensionBonus) parts.push(`Dim +${b.dimensionBonus}`)
    if (b.synergyBonus) parts.push(`Syn +${b.synergyBonus}`)
    if (b.traitBonus) parts.push(`Trait +${b.traitBonus}`)
    if (b.carryOverBonus) parts.push(`Carry +${b.carryOverBonus}`)
    return `${parts.join(' · ')} = ${b.totalPower}`
}

export default function Battle() {
    const dispatch = useAppDispatch()
    const shouldReduceMotion = useReducedMotion()
    const { match, lastTurnResult, status, error } = useAppSelector((state) => state.battle)
    const profile = useAppSelector((state) => state.progression.profile)

    const isFinished = match?.status === 'finished'

    useEffect(() => {
        if (isFinished) {
            dispatch(fetchProfile())
        }
    }, [isFinished, dispatch])

    const handleStartMatch = (presetId?: string): void => {
        dispatch(startBattleMatch(presetId))
    }

    const handlePlayCard = (cardId: number): void => {
        if (!match || match.status !== 'in_progress' || status === 'loading') return
        dispatch(playBattleTurn({ matchId: match.id, cardId }))
    }

    const handleSurrender = (): void => {
        if (!match || match.status !== 'in_progress' || status === 'loading') return
        dispatch(surrenderBattleMatch(match.id))
    }

    const handleReset = (): void => {
        dispatch(resetBattle())
    }

    if (!match) {
        return (
            <main className="r battle-page">
                <div className="battle-inner">
                    <header className="battle-lobby-header">
                        <p className="about-eyebrow">Multiverse Battle Arena</p>
                        <h1>Choose Your Rival</h1>
                        <div className="packs-rules-pill">
                            <span>
                                Health: <strong style={{ color: '#ff8585' }}>{STARTING_HP} HP</strong>
                            </span>
                            <span>|</span>
                            <span>
                                Match: <strong style={{ color: '#39ff88' }}>{MAX_TURNS} Turns Max</strong>
                            </span>
                            <span>|</span>
                            <span>
                                Dimensions:{' '}
                                <strong style={{ color: '#bef264' }}>
                                    Rotate Every {TURNS_PER_DIMENSION} Turns
                                </strong>
                            </span>
                        </div>
                    </header>

                    {error && (
                        <div className="deck-feedback deck-feedback-err" role="alert">
                            {error}
                        </div>
                    )}

                    <section className="battle-presets-grid" aria-label="Rival presets">
                        {OPPONENT_PRESETS.map((preset) => (
                            <article key={preset.id} className="glass h battle-preset-card">
                                <div className="home-card-top">
                                    <div className="battle-rival-avatars" aria-hidden="true">
                                        {preset.cardIds.slice(0, 3).map((cardId) => (
                                            <span key={cardId} className="battle-rival-avatar">
                                                <img
                                                    src={`${PUBLIC_API_URL}/api/character/avatar/${cardId}.jpeg`}
                                                    alt=""
                                                    loading="lazy"
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = 'none'
                                                    }}
                                                />
                                            </span>
                                        ))}
                                    </div>
                                    <span className="home-card-badge home-card-badge-danger">
                                        {STARTING_HP} HP Rival
                                    </span>
                                </div>

                                <h2>{preset.name}</h2>
                                <p>{preset.description}</p>

                                <div className="home-card-footer">
                                    <span className="home-card-meta">+{WIN_REWARD_PF} PF Win</span>
                                    <button
                                        type="button"
                                        className="btn home-card-button"
                                        disabled={status === 'loading'}
                                        onClick={() => handleStartMatch(preset.id)}
                                    >
                                        <CrossedSwordsIcon size={15} />
                                        <span>
                                            {status === 'loading' ? 'Opening...' : 'Start Duel'}
                                        </span>
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>

                    <div style={{ textAlign: 'center', marginTop: 12 }}>
                        <button
                            type="button"
                            className="btn g"
                            disabled={status === 'loading'}
                            onClick={() => handleStartMatch(undefined)}
                        >
                            Random Multiverse Rival
                        </button>
                    </div>
                </div>
            </main>
        )
    }

    const activeDimension = getActiveDimension(match)
    const nextDimension = getNextDimension(match)
    const turnsUntilRotation =
        TURNS_PER_DIMENSION - ((match.currentTurn - 1) % TURNS_PER_DIMENSION)

    const playerHpPct = Math.round((match.playerHp / STARTING_HP) * 100)
    const opponentHpPct = Math.round((match.opponentHp / STARTING_HP) * 100)

    const playedTurnByCardId = new Map(
        match.turns.map((turn) => [turn.playerCard.id, turn.turn])
    )

    const currentStreak = profile?.stats.currentStreak ?? 0
    const isHotStreak = currentStreak >= 5

    const rewardSummary =
        isFinished && match.winner
            ? calculateMatchReward(match.winner, currentStreak, match.endReason ?? undefined)
            : null

    return (
        <main className="r battle-page">
            <div className="battle-inner">
                <section className="battle-hud" aria-label="Battle status">
                    <div className="glass battle-hp-card battle-hp-card-player">
                        <div className="battle-hp-top">
                            <span className="battle-side-name battle-side-player">
                                <PersonIcon className="battle-side-icon" />
                                <span>YOU (Active Squad)</span>
                            </span>
                            <motion.span
                                key={`php-${match.playerHp}`}
                                className="battle-score-player"
                                initial={false}
                                animate={
                                    shouldReduceMotion || match.playerHp === STARTING_HP
                                        ? { scale: 1 }
                                        : { scale: [1, 1.24, 1] }
                                }
                                transition={{ duration: 0.32, ease: 'easeOut' }}
                            >
                                {match.playerHp} / {STARTING_HP} HP
                            </motion.span>
                        </div>
                        <div className="battle-hp-bar">
                            <div
                                className="battle-hp-fill-player"
                                style={{ width: `${playerHpPct}%` }}
                            />
                        </div>
                        <div className="battle-synergies-row">
                            {match.playerSynergies.map((syn) => (
                                <span
                                    key={syn.id}
                                    className={`battle-syn-tag ${
                                        syn.type === 'origin' ? 'battle-syn-origin' : ''
                                    }`}
                                >
                                    {syn.label}
                                </span>
                            ))}
                            {match.playerCarryOverBonus > 0 && (
                                <span className="battle-syn-tag battle-syn-origin">
                                    Last Breath +{match.playerCarryOverBonus} PWR Next
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="glass battle-dimension-card">
                        <span className="battle-turn-label">
                            Turn {match.currentTurn} / {MAX_TURNS}
                        </span>
                        <h2 className="battle-dimension-name">
                            <PublicIcon fontSize="small" />
                            <span>{activeDimension.name}</span>
                        </h2>
                        <p className="battle-dimension-rule">
                            <span className="battle-rule-prefix">Active Rule:</span>{' '}
                            <strong>{activeDimension.description}</strong>
                        </p>
                        {nextDimension && (
                            <span className="battle-next-dim">
                                NEXT: {nextDimension.name} (in {turnsUntilRotation} turn
                                {turnsUntilRotation > 1 ? 's' : ''})
                            </span>
                        )}
                    </div>

                    <div className="glass battle-hp-card battle-hp-card-opponent">
                        <div className="battle-hp-top">
                            <motion.span
                                key={`ohp-${match.opponentHp}`}
                                className="battle-score-opponent"
                                initial={false}
                                animate={
                                    shouldReduceMotion || match.opponentHp === STARTING_HP
                                        ? { scale: 1 }
                                        : { scale: [1, 1.24, 1] }
                                }
                                transition={{ duration: 0.32, ease: 'easeOut' }}
                            >
                                {match.opponentHp} / {STARTING_HP} HP
                            </motion.span>
                            <span className="battle-side-name battle-side-opponent">
                                <SmartToyIcon className="battle-side-icon" />
                                <span>RIVAL: {match.opponentName}</span>
                            </span>
                        </div>
                        <div className="battle-hp-bar">
                            <div
                                className="battle-hp-fill-opponent"
                                style={{ width: `${opponentHpPct}%` }}
                            />
                        </div>
                        <div className="battle-synergies-row battle-synergies-row-right">
                            {match.opponentSynergies.map((syn) => (
                                <span
                                    key={syn.id}
                                    className={`battle-syn-tag ${
                                        syn.type === 'origin'
                                            ? 'battle-syn-origin'
                                            : 'battle-syn-opponent'
                                    }`}
                                >
                                    {syn.label}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {error && (
                    <div className="deck-feedback deck-feedback-err" role="alert">
                        {error}
                    </div>
                )}

                <section className="battle-clash-stage" aria-label="Clash arena">
                    {lastTurnResult ? (
                        <motion.div
                            key={`p-${lastTurnResult.turn}`}
                            className={`battle-clash-card-wrap battle-clash-card-player ${
                                lastTurnResult.winner === 'player'
                                    ? 'battle-card-winner'
                                    : lastTurnResult.winner === 'opponent'
                                        ? 'battle-card-loser'
                                        : ''
                            }`}
                            initial={shouldReduceMotion ? false : { opacity: 0, x: -24, scale: 0.96 }}
                            animate={{
                                opacity: lastTurnResult.winner === 'opponent' ? 0.62 : 1,
                                x: 0,
                                scale:
                                    lastTurnResult.winner === 'player'
                                        ? 1.04
                                        : lastTurnResult.winner === 'opponent'
                                            ? 0.94
                                            : 1
                            }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {lastTurnResult.winner !== 'draw' && (
                                <span
                                    className={`battle-outcome-pill ${
                                        lastTurnResult.winner === 'player'
                                            ? 'battle-outcome-win'
                                            : 'battle-outcome-loss'
                                    }`}
                                >
                                    {lastTurnResult.winner === 'player' ? 'Winner' : 'Defeated'}
                                </span>
                            )}
                            <GameCard
                                card={lastTurnResult.playerCard}
                                glowVariant="player"
                                linkToDetail={false}
                            />
                        </motion.div>
                    ) : (
                        <div className="battle-clash-placeholder battle-clash-placeholder-player">
                            <span className="battle-slot-tag battle-slot-tag-player">Your Play</span>
                            <p>Select a card from your squad below to launch Turn 1.</p>
                        </div>
                    )}

                    <div className="glass battle-resolution-box">
                        {lastTurnResult ? (
                            <>
                                <span className="battle-turn-label">
                                    Turn {lastTurnResult.turn} Clash · {lastTurnResult.dimension.name}
                                </span>
                                <div className="battle-vs-row">
                                    <span className="battle-score-player">
                                        {lastTurnResult.playerBreakdown.totalPower} PWR
                                    </span>
                                    <span style={{ fontSize: 14, color: '#82b898' }}>VS</span>
                                    <span className="battle-score-opponent">
                                        {lastTurnResult.opponentBreakdown.totalPower} PWR
                                    </span>
                                </div>
                                <p className="battle-breakdown-line">
                                    <span className="battle-breakdown-you">You:</span>{' '}
                                    {formatBreakdown(lastTurnResult.playerBreakdown)}
                                </p>
                                <p className="battle-breakdown-line">
                                    <span className="battle-breakdown-rival">Rival:</span>{' '}
                                    {formatBreakdown(lastTurnResult.opponentBreakdown)}
                                </p>
                                <motion.p
                                    key={`dmg-${lastTurnResult.turn}`}
                                    className={`battle-damage-banner ${
                                        lastTurnResult.winner === 'player'
                                            ? 'battle-damage-win'
                                            : lastTurnResult.winner === 'opponent'
                                                ? 'battle-damage-loss'
                                                : 'battle-damage-draw'
                                    }`}
                                    initial={
                                        shouldReduceMotion ? false : { opacity: 0, scale: 0.78, y: 6 }
                                    }
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={
                                        shouldReduceMotion
                                            ? { duration: 0 }
                                            : { type: 'spring', stiffness: 380, damping: 20 }
                                    }
                                >
                                    {lastTurnResult.winner === 'player'
                                        ? `-${lastTurnResult.damage} HP INFLICTED!`
                                        : lastTurnResult.winner === 'opponent'
                                            ? `-${lastTurnResult.damage} HP TAKEN!`
                                            : 'CLASH TIED · 0 DAMAGE'}
                                </motion.p>
                            </>
                        ) : (
                            <>
                                <span className="battle-turn-label">Portal Arena Ready</span>
                                <p className="battle-breakdown-line">
                                    Active Rule: <strong>{activeDimension.description}</strong>
                                </p>
                                <p className="battle-breakdown-line">
                                    Play your strongest counter to deal direct HP damage.
                                </p>
                            </>
                        )}
                    </div>

                    {lastTurnResult ? (
                        <motion.div
                            key={`o-${lastTurnResult.turn}`}
                            className={`battle-clash-card-wrap battle-clash-card-opponent ${
                                lastTurnResult.winner === 'opponent'
                                    ? 'battle-card-winner'
                                    : lastTurnResult.winner === 'player'
                                        ? 'battle-card-loser'
                                        : ''
                            }`}
                            initial={shouldReduceMotion ? false : { opacity: 0, x: 24, scale: 0.96 }}
                            animate={{
                                opacity: lastTurnResult.winner === 'player' ? 0.62 : 1,
                                x: 0,
                                scale:
                                    lastTurnResult.winner === 'opponent'
                                        ? 1.04
                                        : lastTurnResult.winner === 'player'
                                            ? 0.94
                                            : 1
                            }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {lastTurnResult.winner !== 'draw' && (
                                <span
                                    className={`battle-outcome-pill ${
                                        lastTurnResult.winner === 'opponent'
                                            ? 'battle-outcome-win'
                                            : 'battle-outcome-loss'
                                    }`}
                                >
                                    {lastTurnResult.winner === 'opponent' ? 'Winner' : 'Defeated'}
                                </span>
                            )}
                            <GameCard
                                card={lastTurnResult.opponentCard}
                                glowVariant="opponent"
                                linkToDetail={false}
                            />
                        </motion.div>
                    ) : (
                        <div className="battle-clash-placeholder battle-clash-placeholder-opponent">
                            <span className="battle-slot-tag battle-slot-tag-opponent">Rival Play</span>
                            <p>{match.opponentName} is choosing a counter card...</p>
                        </div>
                    )}
                </section>

                <section className="battle-hand-section" aria-label="Your battle squad">
                    <div className="battle-hand-header">
                        <h3>
                            Your Battle Squad (
                            {isFinished
                                ? 'Match Complete'
                                : `Select a card for Turn ${match.currentTurn}`}
                            )
                        </h3>
                        {!isFinished && (
                            <button
                                type="button"
                                className="battle-surrender-btn"
                                disabled={status === 'loading'}
                                onClick={handleSurrender}
                                title="Forfeit this match (0 PF reward)"
                            >
                                <FlagIcon className="battle-surrender-icon" />
                                <span>Surrender</span>
                            </button>
                        )}
                    </div>
                    <ScrollContainer className="battle-hand-grid">
                        {match.playerDeck.map((card) => {
                            const usedOnTurn = playedTurnByCardId.get(card.id)
                            return (
                                <GameCard
                                    key={card.id}
                                    card={card}
                                    compact
                                    linkToDetail={false}
                                    playedLabel={usedOnTurn ? `Played T${usedOnTurn}` : undefined}
                                    onClick={
                                        usedOnTurn || isFinished
                                            ? undefined
                                            : () => handlePlayCard(card.id)
                                    }
                                />
                            )
                        })}
                    </ScrollContainer>
                </section>
            </div>

            {isFinished && (
                <div className="battle-modal-backdrop" role="dialog" aria-modal="true">
                    <motion.div
                        className={`glass battle-modal battle-modal-${match.winner ?? 'draw'}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: 'easeOut' }}
                    >
                        <span
                            className={`home-card-badge${
                                match.winner === 'opponent'
                                    ? ' home-card-badge-danger'
                                    : match.winner === 'player'
                                        ? ' home-card-badge-gold'
                                        : ''
                            }`}
                            style={{ alignSelf: 'center' }}
                        >
                            {match.endReason === 'ko'
                                ? 'KO Finish'
                                : match.endReason === 'surrender'
                                    ? 'Surrendered'
                                    : 'Deck Exhausted · Turn 8'}
                        </span>
                        <motion.h2
                            className={`wm battle-finish-title battle-finish-${match.winner ?? 'draw'}`}
                            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.62, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={
                                shouldReduceMotion
                                    ? { duration: 0 }
                                    : { type: 'spring', stiffness: 320, damping: 18, delay: 0.08 }
                            }
                        >
                            <span
                                className={
                                    match.winner === 'player'
                                        ? 'battle-victory-float'
                                        : match.winner === 'opponent'
                                            ? 'battle-defeat-pulse'
                                            : 'battle-draw-pulse'
                                }
                            >
                                {match.winner === 'player'
                                    ? 'VICTORY'
                                    : match.winner === 'opponent'
                                        ? 'DEFEAT'
                                        : 'DRAW'}
                            </span>
                        </motion.h2>
                        <p className="home-card-meta" style={{ fontSize: 14 }}>
                            Final HP: You {match.playerHp} HP vs {match.opponentName} {match.opponentHp} HP
                        </p>

                        {rewardSummary && (
                            <motion.div
                                className="battle-reward-box"
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: shouldReduceMotion ? 0 : 0.25,
                                    delay: shouldReduceMotion ? 0 : 0.22
                                }}
                            >
                                <span>Match Reward</span>
                                <div className="battle-reward-values">
                                    <strong className="battle-reward-base">
                                        +{rewardSummary.baseReward} PF
                                    </strong>
                                    {rewardSummary.streakBonus > 0 && (
                                        <span
                                            className={`battle-streak-bonus ${
                                                isHotStreak
                                                    ? 'battle-streak-bonus-hot'
                                                    : 'battle-streak-bonus-warm'
                                            }`}
                                        >
                                            {isHotStreak ? (
                                                <LocalFireDepartmentIcon className="battle-streak-bonus-icon" />
                                            ) : (
                                                <BoltIcon className="battle-streak-bonus-icon" />
                                            )}
                                            <span>+{rewardSummary.streakBonus} PF Streak Bonus</span>
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button type="button" className="btn" onClick={handleReset}>
                                <ReplayIcon fontSize="small" />
                                <span>Play Again</span>
                            </button>
                            <Link className="btn g" to="/packs" onClick={handleReset}>
                                Open Packs
                            </Link>
                        </div>
                    </motion.div>
                </div>
            )}
        </main>
    )
}
