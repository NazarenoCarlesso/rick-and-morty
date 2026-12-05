import { useEffect, useState, type SyntheticEvent } from 'react'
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
    const [startingTarget, setStartingTarget] = useState<string | null>(null)

    useEffect(() => {
        if (!loading) {
            setStartingTarget(null)
        }
    }, [loading])

    const handleStart = (target: string, presetId?: string): void => {
        if (loading) return
        setStartingTarget(target)
        onStartMatch(presetId)
    }

    const handleRandomMatch = (): void => handleStart('random', undefined)
    const isRandomLoading = loading && startingTarget === 'random'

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
                        const isPresetLoading = loading && startingTarget === preset.id
                        const handleSelectPreset = (): void => handleStart(preset.id, preset.id)
                        const startAction = (
                            <button
                                type="button"
                                className="btn home-card-button"
                                disabled={isPresetLoading}
                                onClick={handleSelectPreset}
                            >
                                <CrossedSwordsIcon size={15} />
                                <span>{isPresetLoading ? 'Opening...' : 'Start Duel'}</span>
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
                        disabled={isRandomLoading}
                        onClick={handleRandomMatch}
                    >
                        {isRandomLoading ? 'Opening...' : 'Random Multiverse Rival'}
                    </button>
                </div>
            </div>
        </main>
    )
}
