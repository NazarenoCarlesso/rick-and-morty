/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_DATA_SOURCE?: 'api' | 'static' | string
    readonly VITE_API_BASE_URL?: string
    readonly VITE_RICK_AND_MORTY_API_URL?: string
    readonly VITE_APP_ENV?: 'dev' | 'prd' | string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}

declare const __APP_VERSION__: string
