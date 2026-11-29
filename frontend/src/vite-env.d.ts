/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_BACK?: string
    readonly VITE_DATA_SOURCE?: 'api' | 'static' | string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
