import type { TopEpisodeSummary } from '@/adapters'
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
    const pinnedLabel = `${totalCount} ${totalCount === 1 ? 'Card' : 'Cards'} Pinned`
    const episodeName =
        totalCount === 0 ? 'None yet' : (topEpisode?.name ?? 'Loading...')
    const episodeSub =
        totalCount === 0
            ? '0 episodes'
            : topEpisode
                ? `${topEpisode.code ? `${topEpisode.code} · ` : ''}${topEpisode.appearances} ${
                      topEpisode.appearances === 1 ? 'bookmark' : 'bookmarks'
                  }`
                : 'Scanning multiverse...'

    return (
        <section className="glass favorites-vault-header" aria-label="Favorites overview">
            <div className="favorites-vault-copy">
                <div className="favorites-vault-eyebrow-row">
                    <span className="favorites-vault-eyebrow">Multiverse Vault</span>
                    <span className="favorites-pinned-pill">{pinnedLabel}</span>
                </div>
                <h1>Favorite Characters</h1>
                <p>
                    Your curated showcase of personal favorite characters, iconic variants, and
                    memorable encounters across the multiverse.
                </p>
            </div>

            <div className="favorites-vault-stats" aria-label="Vault highlights">
                <div className="favorites-stat-tile">
                    <span className="favorites-stat-label">Favorite Origin</span>
                    <strong className="favorites-stat-value" title={vaultStats.originLabel}>
                        {vaultStats.originLabel}
                    </strong>
                    <span className="favorites-stat-sub">{vaultStats.originSub}</span>
                </div>

                <div className="favorites-stat-tile favorites-stat-species">
                    <span className="favorites-stat-label">Favorite Species</span>
                    <strong className="favorites-stat-value" title={vaultStats.speciesLabel}>
                        {vaultStats.speciesLabel}
                    </strong>
                    <span className="favorites-stat-sub">{vaultStats.speciesSub}</span>
                </div>

                <div className="favorites-stat-tile favorites-stat-power">
                    <span className="favorites-stat-label">Top Featured Episode</span>
                    <strong
                        className="favorites-stat-value"
                        title={topEpisode?.name ?? 'Loading episode...'}
                    >
                        {episodeName}
                    </strong>
                    <span className="favorites-stat-sub">{episodeSub}</span>
                </div>
            </div>
        </section>
    )
}
