export const locales = ["en", "es"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

/** Nombre de la cookie que guarda el idioma activo. */
export const LOCALE_COOKIE = "locale"

/** Un año, en segundos. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** Etiquetas para el selector de idioma. Se escriben en su propio idioma. */
export const localeLabels: Record<Locale, string> = {
  en: "English",
  es: "Español",
}

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (locales as readonly string[]).includes(value)
  )
}
