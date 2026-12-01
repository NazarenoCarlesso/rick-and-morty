import { useEffect } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import BoltIcon from '@mui/icons-material/Bolt'
import PublicIcon from '@mui/icons-material/Public'
import ReplayIcon from '@mui/icons-material/Replay'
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
import { GameCard, Portal } from '../components'
import {
    fetchProfile,
    playBattleTurn,
    resetBattle,
    startBattleMatch,
    useAppDispatch,
    useAppSelector
} from '../redux'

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

    const handleReset = (): void => {
        dispatch(resetBattle())
    }

    if (!match) {
        return (
            <main className="r battle-page">
                <Portal position="left" />
                <Portal position="right" />

                <div className="battle-inner">
                    <header className="about-heading">
                        <p className="about-eyebrow">Multiverse Battle Arena</p>
                        <h1>Choose Your Rival</h1>
                        <p>
                            20 HP per player · 8 turns max · Dimensions rotate every {TURNS_PER_DIMENSION} turns.
                            Deal direct HP damage by overpowering your rival.
                        </p>
                    </header>

                    {error && (
                        <div className="deck-feedback deck-feedback-err" role="alert">
                            {error}
                        </div>
                    )}

                    <section className="battle-presets-grid" aria-label="Rival presets">
                        {OPPONENT_PRESETS.map((preset) => (
                            <article key={preset.id} className="glass h battle-preset-card">
                                <span className="home-card-badge home-card-badge-danger">
                                    {STARTING_HP} HP RIVAL
                                </span>
                                <h2>{preset.name}</h2>
                                <p>{preset.description}</p>
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={status === 'loading'}
                                    onClick={() => handleStartMatch(preset.id)}
                                >
                                    <BoltIcon
                                        fontSize="small"
                                        style={{ verticalAlign: 'middle', marginRight: 4 }}
                                    />
                                    {status === 'loading' ? 'Opening Portal...' : 'Start Duel'}
                                </button>
                            </article>
                        ))}
                    </section>

                    <div style={{ textAlign: 'center', marginTop: 8 }}>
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

    const rewardSummary =
        isFinished && match.winner
            ? calculateMatchReward(match.winner, profile?.stats.currentStreak ?? 0)
            : null

    return (
        <main className="r battle-page">
            <div className="battle-inner">
                <section className="battle-hud" aria-label="Battle status">
                    <div className="glass battle-hp-card">
                        <div className="battle-hp-top">
                            <span>YOU (Active Squad)</span>
                            <span className="battle-score-player">
                                {match.playerHp} / {STARTING_HP} HP
                            </span>
                        </div>
                        <div className="battle-hp-bar">
                            <div
                                className="battle-hp-fill-player"
                                style={{ width: `${playerHpPct}%` }}
                            />
                        </div>
                        <div className="deck-synergies">
                            {match.playerSynergies.map((syn) => (
                                <span
                                    key={syn.id}
                                    className={`synergy-pill ${
                                        syn.type === 'origin' ? 'synergy-pill-origin' : ''
                                    }`}
                                >
                                    {syn.label}
                                </span>
                            ))}
                            {match.playerCarryOverBonus > 0 && (
                                <span className="synergy-pill synergy-pill-origin">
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
                            <PublicIcon
                                fontSize="small"
                                style={{ verticalAlign: 'middle', marginRight: 6 }}
                            />
                            {activeDimension.name}
                        </h2>
                        <p className="battle-dimension-rule">{activeDimension.description}</p>
                        {nextDimension && (
                            <span className="battle-next-dim">
                                NEXT: {nextDimension.name} (in {turnsUntilRotation} turn
                                {turnsUntilRotation > 1 ? 's' : ''})
                            </span>
                        )}
                    </div>

                    <div className="glass battle-hp-card">
                        <div className="battle-hp-top">
                            <span>RIVAL: {match.opponentName}</span>
                            <span className="battle-score-opponent">
                                {match.opponentHp} / {STARTING_HP} HP
                            </span>
                        </div>
                        <div className="battle-hp-bar">
                            <div
                                className="battle-hp-fill-opponent"
                                style={{ width: `${opponentHpPct}%` }}
                            />
                        </div>
                        <div className="deck-synergies">
                            {match.opponentSynergies.map((syn) => (
                                <span
                                    key={syn.id}
                                    className={`synergy-pill ${
                                        syn.type === 'origin' ? 'synergy-pill-origin' : ''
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
                            initial={{ opacity: 0, x: -24 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <GameCard
                                card={lastTurnResult.playerCard}
                                glowVariant="player"
                                linkToDetail={false}
                            />
                        </motion.div>
                    ) : (
                        <div className="battle-clash-placeholder">
                            Select a card from your squad below to launch Turn 1.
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
                                    You: {formatBreakdown(lastTurnResult.playerBreakdown)}
                                </p>
                                <p className="battle-breakdown-line">
                                    Rival: {formatBreakdown(lastTurnResult.opponentBreakdown)}
                                </p>
                                <p
                                    className={`battle-damage-banner ${
                                        lastTurnResult.winner === 'player'
                                            ? 'battle-damage-win'
                                            : lastTurnResult.winner === 'opponent'
                                                ? 'battle-damage-loss'
                                                : 'battle-damage-draw'
                                    }`}
                                >
                                    {lastTurnResult.winner === 'player'
                                        ? `-${lastTurnResult.damage} HP INFLICTED!`
                                        : lastTurnResult.winner === 'opponent'
                                            ? `-${lastTurnResult.damage} HP TAKEN!`
                                            : 'CLASH TIED · 0 DAMAGE'}
                                </p>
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
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <GameCard
                                card={lastTurnResult.opponentCard}
                                glowVariant="opponent"
                                linkToDetail={false}
                            />
                        </motion.div>
                    ) : (
                        <div className="battle-clash-placeholder">
                            {match.opponentName} is choosing a counter card...
                        </div>
                    )}
                </section>

                <section className="battle-hand-section" aria-label="Your battle squad">
                    <h3>
                        Your Battle Squad (
                        {isFinished
                            ? 'Match Complete'
                            : `Select a card for Turn ${match.currentTurn}`}
                        )
                    </h3>
                    <div className="battle-hand-grid">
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
                    </div>
                </section>
            </div>

            {isFinished && (
                <div className="battle-modal-backdrop" role="dialog" aria-modal="true">
                    <motion.div
                        className="glass battle-modal"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <span className="home-card-badge" style={{ alignSelf: 'center' }}>
                            {match.endReason === 'ko' ? 'KO Finish' : 'Deck Exhausted · Turn 8'}
                        </span>
                        <h2 className="wm" style={{ margin: 0, fontSize: 38 }}>
                            {match.winner === 'player'
                                ? 'VICTORY'
                                : match.winner === 'opponent'
                                    ? 'DEFEAT'
                                    : 'DRAW'}
                        </h2>
                        <p className="home-card-meta" style={{ fontSize: 14 }}>
                            Final HP: You {match.playerHp} HP vs {match.opponentName} {match.opponentHp} HP
                        </p>

                        {rewardSummary && (
                            <div className="battle-reward-box">
                                <span>Match Reward</span>
                                <strong style={{ color: '#39ff88' }}>
                                    +{rewardSummary.totalReward} PF
                                    {rewardSummary.streakBonus > 0
                                        ? ` (incl. +${rewardSummary.streakBonus} Streak)`
                                        : ''}
                                </strong>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button type="button" className="btn" onClick={handleReset}>
                                <ReplayIcon
                                    fontSize="small"
                                    style={{ verticalAlign: 'middle', marginRight: 6 }}
                                />
                                Play Again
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
