import ScrollContainer from 'react-indiana-drag-scroll'
import type { MatchState } from '@rick-and-morty/shared'
import { FlagIcon, GameCard } from '@/components'
import { interpolate, useTranslation } from '@/i18n'

export interface BattleHandProps {
    match: MatchState
    isFinished: boolean
    loading: boolean
    onPlayCard: (cardId: number) => void
    onSurrender: () => void
}

export default function BattleHand({
    match,
    isFinished,
    loading,
    onPlayCard,
    onSurrender
}: BattleHandProps) {
    const { t } = useTranslation()
    const playedTurnByCardId = new Map(
        match.turns.map((turn) => [turn.playerCard.id, turn.turn])
    )
    const headerStatus = isFinished
        ? t.battle.matchComplete
        : interpolate(t.battle.selectCardTurn, { turn: match.currentTurn })

    return (
        <section className="battle-hand-section" aria-label="Your battle squad">
            <div className="battle-hand-header">
                <h3>{interpolate(t.battle.yourBattleSquad, { status: headerStatus })}</h3>
                {!isFinished && (
                    <button
                        type="button"
                        className="battle-surrender-btn"
                        disabled={loading}
                        onClick={onSurrender}
                        title={t.battle.surrenderTitle}
                    >
                        <FlagIcon className="battle-surrender-icon" />
                        <span>{t.battle.surrender}</span>
                    </button>
                )}
            </div>

            <ScrollContainer className="battle-hand-grid">
                {match.playerDeck.map((card) => {
                    const usedOnTurn = playedTurnByCardId.get(card.id)
                    const handleClick =
                        usedOnTurn || isFinished ? undefined : () => onPlayCard(card.id)

                    return (
                        <GameCard
                            key={card.id}
                            card={card}
                            compact
                            linkToDetail={false}
                            playedLabel={
                                usedOnTurn
                                    ? interpolate(t.battle.playedTurn, { turn: usedOnTurn })
                                    : undefined
                            }
                            onClick={handleClick}
                        />
                    )
                })}
            </ScrollContainer>
        </section>
    )
}
