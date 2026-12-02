import { useEffect } from 'react'
import {
    fetchProfile,
    playBattleTurn,
    resetBattle,
    startBattleMatch,
    surrenderBattleMatch,
    useAppDispatch,
    useAppSelector
} from '@/redux'
import '@/styles/pages/battle.css'
import BattleClashStage from './BattleClashStage'
import BattleHand from './BattleHand'
import BattleHud from './BattleHud'
import BattleLobby from './BattleLobby'
import BattleResultModal from './BattleResultModal'

export default function Battle() {
    const dispatch = useAppDispatch()
    const { match, lastTurnResult, status, error } = useAppSelector((state) => state.battle)
    const profile = useAppSelector((state) => state.progression.profile)

    const isLoading = status === 'loading'
    const isFinished = match?.status === 'finished'
    const currentStreak = profile?.stats.currentStreak ?? 0

    useEffect(() => {
        if (isFinished) {
            dispatch(fetchProfile())
        }
    }, [isFinished, dispatch])

    const handleStartMatch = (presetId?: string): void => {
        dispatch(startBattleMatch(presetId))
    }

    const handlePlayCard = (cardId: number): void => {
        if (!match || match.status !== 'in_progress' || isLoading) return
        dispatch(playBattleTurn({ matchId: match.id, cardId }))
    }

    const handleSurrender = (): void => {
        if (!match || match.status !== 'in_progress' || isLoading) return
        dispatch(surrenderBattleMatch(match.id))
    }

    const handleReset = (): void => {
        dispatch(resetBattle())
    }

    if (!match) {
        return (
            <BattleLobby
                loading={isLoading}
                error={error}
                onStartMatch={handleStartMatch}
            />
        )
    }

    return (
        <main className="r battle-page">
            <div className="battle-inner">
                <BattleHud match={match} />

                {error && (
                    <div className="deck-feedback deck-feedback-err" role="alert">
                        {error}
                    </div>
                )}

                <BattleClashStage match={match} lastTurnResult={lastTurnResult} />

                <BattleHand
                    match={match}
                    isFinished={isFinished}
                    loading={isLoading}
                    onPlayCard={handlePlayCard}
                    onSurrender={handleSurrender}
                />
            </div>

            {isFinished && (
                <BattleResultModal
                    match={match}
                    currentStreak={currentStreak}
                    onReset={handleReset}
                />
            )}
        </main>
    )
}
