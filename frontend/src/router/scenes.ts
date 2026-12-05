export type AmbientScene = 'home' | 'battle' | 'deck' | 'packs' | 'favorites' | 'detail' | 'about'

const ROUTE_SCENES: Record<string, AmbientScene> = {
    '': 'home',
    home: 'home',
    battle: 'battle',
    deck: 'deck',
    packs: 'packs',
    favorites: 'favorites',
    leaderboard: 'battle',
    detail: 'detail',
    about: 'about'
}

export function getAmbientScene(pathname: string): AmbientScene {
    const segment = pathname.split('/')[1] ?? ''
    return ROUTE_SCENES[segment] ?? 'home'
}
