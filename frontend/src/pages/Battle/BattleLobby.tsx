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
import { interpolate, useTranslation } from '@/i18n'

const WIN_REWARD_PF = calculateMatchReward('player', 0).baseReward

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
    const { t } = useTranslation()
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

    const battleRules: PageHeaderRule[] = [
        { label: t.battle.ruleHealth, value: `${STARTING_HP} HP`, color: '#ff8585' },
        {
            label: t.battle.ruleMatch,
            value: interpolate(t.battle.ruleMatchVal, { turns: MAX_TURNS }),
            color: '#39ff88'
        },
        {
            label: t.battle.ruleDimensions,
            value: interpolate(t.battle.ruleDimensionsVal, { turns: TURNS_PER_DIMENSION }),
            color: '#bef264'
        }
    ]

    return (
        <main className="r battle-page">
            <div className="battle-inner">
                <PageHeader
                    eyebrow={t.battle.eyebrow}
                    title={t.battle.title}
                    rules={battleRules}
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
                                <span>{isPresetLoading ? t.battle.opening : t.battle.startDuel}</span>
                            </button>
                        )

                        const localizedPreset =
                            t.battle.presets[preset.id as keyof typeof t.battle.presets]

                        return (
                            <FeatureCard
                                key={preset.id}
                                className="battle-preset-card"
                                leading={<RivalAvatars cardIds={preset.cardIds} />}
                                badge={interpolate(t.battle.hpRival, { hp: STARTING_HP })}
                                badgeVariant="danger"
                                title={localizedPreset?.name ?? preset.name}
                                description={localizedPreset?.description ?? preset.description}
                                meta={interpolate(t.battle.pfWin, { pf: WIN_REWARD_PF })}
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
                        {isRandomLoading ? t.battle.opening : t.battle.randomRival}
                    </button>
                </div>
            </div>
        </main>
    )
}
