import type { SyntheticEvent } from 'react'
import {
    MAX_TURNS,
    OPPONENT_PRESETS,
    STARTING_HP,
    TURNS_PER_DIMENSION,
    calculateMatchReward
} from '@rick-and-morty/shared'
import { getCharacterAvatarUrl } from '@/adapters'
import { CrossedSwordsIcon, FeatureCard, PageHeader, type PageHeaderRule } from '@/components'

const WIN_REWARD_PF = calculateMatchReward('player', 0).baseReward

const BATTLE_RULES: PageHeaderRule[] = [
    { label: 'Health', value: `${STARTING_HP} HP`, color: '#ff8585' },
    { label: 'Match', value: `${MAX_TURNS} Turns Max`, color: '#39ff88' },
    { label: 'Dimensions', value: `Rotate Every ${TURNS_PER_DIMENSION} Turns`, color: '#bef264' }
]

function hideBrokenAvatar(event: SyntheticEvent<HTMLImageElement>): void {
    event.currentTarget.style.display = 'none'
}

interface RivalAvatarsProps {
    cardIds: readonly number[]
}

function RivalAvatars({ cardIds }: RivalAvatarsProps) {
    return (
        <div className="battle-rival-avatars" aria-hidden="true">
            {cardIds.slice(0, 3).map((cardId) => (
                <span key={cardId} className="battle-rival-avatar">
                    <img
                        src={getCharacterAvatarUrl(cardId)}
                        alt=""
                        loading="lazy"
                        onError={hideBrokenAvatar}
                    />
                </span>
            ))}
        </div>
    )
}

export interface BattleLobbyProps {
    loading: boolean
    error: string | null
    onStartMatch: (presetId?: string) => void
}

export default function BattleLobby({ loading, error, onStartMatch }: BattleLobbyProps) {
    const startButtonLabel = loading ? 'Opening...' : 'Start Duel'
    const handleRandomMatch = (): void => onStartMatch(undefined)

    return (
        <main className="r battle-page">
            <div className="battle-inner">
                <PageHeader
                    eyebrow="Multiverse Battle Arena"
                    title="Choose Your Rival"
                    rules={BATTLE_RULES}
                />

                {error && (
                    <div className="deck-feedback deck-feedback-err" role="alert">
                        {error}
                    </div>
                )}

                <section className="battle-presets-grid" aria-label="Rival presets">
                    {OPPONENT_PRESETS.map((preset) => {
                        const handleSelectPreset = (): void => onStartMatch(preset.id)
                        const startAction = (
                            <button
                                type="button"
                                className="btn home-card-button"
                                disabled={loading}
                                onClick={handleSelectPreset}
                            >
                                <CrossedSwordsIcon size={15} />
                                <span>{startButtonLabel}</span>
                            </button>
                        )

                        return (
                            <FeatureCard
                                key={preset.id}
                                className="battle-preset-card"
                                leading={<RivalAvatars cardIds={preset.cardIds} />}
                                badge={`${STARTING_HP} HP Rival`}
                                badgeVariant="danger"
                                title={preset.name}
                                description={preset.description}
                                meta={`+${WIN_REWARD_PF} PF Win`}
                                action={startAction}
                            />
                        )
                    })}
                </section>

                <div style={{ textAlign: 'center', marginTop: 12 }}>
                    <button
                        type="button"
                        className="btn g"
                        disabled={loading}
                        onClick={handleRandomMatch}
                    >
                        Random Multiverse Rival
                    </button>
                </div>
            </div>
        </main>
    )
}
