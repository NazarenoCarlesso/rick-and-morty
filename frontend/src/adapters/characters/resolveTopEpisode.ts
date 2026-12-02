export interface TopEpisodeSummary {
    name: string
    code: string
    appearances: number
}

interface RawCharacterEpisodes {
    id: number
    episode?: string[]
}

interface RawEpisode {
    name?: string
    episode?: string
}

const characterEpisodesCache = new Map<number, string[]>()
const episodeDetailCache = new Map<string, { name: string; code: string }>()

export async function resolveTopFeaturedEpisode(
    characterIds: number[],
    publicApiUrl = import.meta.env.VITE_RICK_AND_MORTY_API_URL || 'https://rickandmortyapi.com'
): Promise<TopEpisodeSummary | null> {
    if (characterIds.length === 0) return null

    const uniqueIds = [...new Set(characterIds)]
    const missingIds = uniqueIds.filter((id) => !characterEpisodesCache.has(id))

    if (missingIds.length > 0) {
        try {
            const response = await fetch(`${publicApiUrl}/api/character/${missingIds.join(',')}`)
            if (response.ok) {
                const payload = (await response.json()) as RawCharacterEpisodes | RawCharacterEpisodes[]
                const list = Array.isArray(payload) ? payload : [payload]
                for (const item of list) {
                    if (typeof item.id === 'number') {
                        characterEpisodesCache.set(item.id, Array.isArray(item.episode) ? item.episode : [])
                    }
                }
            }
        } catch {
            // Fall through using whatever is already cached
        }
    }

    const episodeCounts = new Map<string, number>()
    for (const id of uniqueIds) {
        const episodes = characterEpisodesCache.get(id) ?? []
        for (const url of episodes) {
            episodeCounts.set(url, (episodeCounts.get(url) ?? 0) + 1)
        }
    }

    let topUrl = ''
    let topCount = 0
    for (const [url, count] of episodeCounts.entries()) {
        if (count > topCount) {
            topUrl = url
            topCount = count
        }
    }

    if (!topUrl) return null

    let detail = episodeDetailCache.get(topUrl)
    if (!detail) {
        try {
            const response = await fetch(topUrl)
            if (!response.ok) return null
            const raw = (await response.json()) as RawEpisode
            if (!raw.name) return null
            detail = {
                name: raw.name,
                code: raw.episode ?? ''
            }
            episodeDetailCache.set(topUrl, detail)
        } catch {
            return null
        }
    }

    return {
        name: detail.name,
        code: detail.code,
        appearances: topCount
    }
}
