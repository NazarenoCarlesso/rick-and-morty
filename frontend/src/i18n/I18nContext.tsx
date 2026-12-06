import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { en, type TranslationDictionary } from './en'
import { es } from './es'

export type Locale = 'en' | 'es'

const STORAGE_KEY = 'rm_locale'
const DICTIONARIES: Record<Locale, TranslationDictionary> = { en, es }

function detectInitialLocale(): Locale {
    if (typeof window === 'undefined') return 'en'
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored === 'en' || stored === 'es') return stored
    } catch {
        // Ignore storage errors
    }
    const navLang = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en'
    return navLang.startsWith('es') ? 'es' : 'en'
}

export function interpolate(
    template: string,
    vars?: Record<string, string | number>
): string {
    if (!vars) return template
    return template.replace(/\{(\w+)\}/g, (_, key: string) =>
        key in vars ? String(vars[key]) : `{${key}}`
    )
}

export interface I18nContextValue {
    locale: Locale
    setLocale: (next: Locale) => void
    toggleLocale: () => void
    t: TranslationDictionary
}

const I18nContext = createContext<I18nContextValue>({
    locale: 'en',
    setLocale: () => {},
    toggleLocale: () => {},
    t: en
})

export function I18nProvider({
    children,
    initialLocale
}: {
    children: ReactNode
    initialLocale?: Locale
}) {
    const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? detectInitialLocale())

    const setLocale = useCallback((next: Locale) => {
        setLocaleState(next)
        try {
            window.localStorage.setItem(STORAGE_KEY, next)
        } catch {
            // Ignore storage errors
        }
    }, [])

    const toggleLocale = useCallback(() => {
        setLocale(locale === 'en' ? 'es' : 'en')
    }, [locale, setLocale])

    const value = useMemo<I18nContextValue>(
        () => ({
            locale,
            setLocale,
            toggleLocale,
            t: DICTIONARIES[locale]
        }),
        [locale, setLocale, toggleLocale]
    )

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useTranslation(): I18nContextValue {
    return useContext(I18nContext)
}
