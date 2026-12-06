import type { TopEpisodeSummary } from '@/adapters'
import { useTranslation } from '@/i18n'
import type { VaultStats } from './favoritesData'

export interface FavoritesHeaderProps {
    totalCount: number
    vaultStats: VaultStats
    topEpisode: TopEpisodeSummary | null
}

export default function FavoritesHeader({
    totalCount,
    vaultStats,
    topEpisode
}: FavoritesHeaderProps) {
    const { t } = useTranslation()
    const pinnedLabel = `${totalCount} ${totalCount === 1 ? t.favorites.cardPinned : t.favorites.cardsPinned}`
    const episodeName =
        totalCount === 0 ? t.favorites.noneYet : (topEpisode?.name ?? t.favorites.loading)
    const episodeSub =
        totalCount === 0
            ? t.favorites.zeroEpisodes
            : topEpisode
                ? `${topEpisode.code ? `${topEpisode.code} · ` : ''}${topEpisode.appearances} ${
                      topEpisode.appearances === 1 ? 'bookmark' : 'bookmarks'
                  }`
                : t.favorites.scanning

    return (
        <section className="glass favorites-vault-header" aria-label="Favorites overview">
            <div className="favorites-vault-copy">
                <div className="favorites-vault-eyebrow-row">
                    <span className="favorites-vault-eyebrow">{t.favorites.eyebrow}</span>
                    <span className="favorites-pinned-pill">{pinnedLabel}</span>
                </div>
                <h1>{t.favorites.title}</h1>
                <p>{t.favorites.subtitle}</p>
            </div>

            <div className="favorites-vault-stats" aria-label="Vault highlights">
                <div className="favorites-stat-tile">
                    <span className="favorites-stat-label">{t.favorites.favoriteOrigin}</span>
                    <strong className="favorites-stat-value" title={vaultStats.originLabel}>
                        {vaultStats.originLabel === 'None yet'
                            ? t.favorites.noneYet
                            : vaultStats.originLabel}
                    </strong>
                    <span className="favorites-stat-sub">{vaultStats.originSub}</span>
                </div>

                <div className="favorites-stat-tile favorites-stat-species">
                    <span className="favorites-stat-label">{t.favorites.favoriteSpecies}</span>
                    <strong className="favorites-stat-value" title={vaultStats.speciesLabel}>
                        {vaultStats.speciesLabel === 'None yet'
                            ? t.favorites.noneYet
                            : vaultStats.speciesLabel}
                    </strong>
                    <span className="favorites-stat-sub">{vaultStats.speciesSub}</span>
                </div>

                <div className="favorites-stat-tile favorites-stat-power">
                    <span className="favorites-stat-label">{t.favorites.topEpisode}</span>
                    <strong
                        className="favorites-stat-value"
                        title={topEpisode?.name ?? t.favorites.loading}
                    >
                        {episodeName}
                    </strong>
                    <span className="favorites-stat-sub">{episodeSub}</span>
                </div>
            </div>
        </section>
    )
}
