import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

import { defaultLocale, type Locale } from "@/i18n/config"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const CURRENCY_SYMBOLS = { HNL: "L.", USD: "$", EUR: "€" }

export const CURRENCY_OPTIONS = [
  { value: "HNL" },
  { value: "USD" },
  { value: "EUR" },
] as const
type Currency = keyof typeof CURRENCY_SYMBOLS

export type { Currency }

/**
 * Código BCP 47 usado por `Intl` para cada locale de la app.
 * `es` cubre las convenciones de español latinoamericano.
 */
const INTL_LOCALES: Record<Locale, string> = {
  en: "en-US",
  es: "es",
}

export function toIntlLocale(locale: Locale = defaultLocale): string {
  return INTL_LOCALES[locale] ?? INTL_LOCALES[defaultLocale]
}

export function formatCurrency(
  value: string | number,
  currency: Currency = "HNL",
  locale: Locale = defaultLocale
) {
  const num = typeof value === "string" ? parseFloat(value) : value
  if (isNaN(num)) return "0.00"
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency
  const formatted = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
  return `${symbol} ${formatted}`
}

export function formatCompactCurrency(
  value: string | number,
  currency: Currency = "HNL",
  locale: Locale = defaultLocale
) {
  const num = typeof value === "string" ? parseFloat(value) : value
  if (isNaN(num)) return "0"
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency
  const formatted = new Intl.NumberFormat(toIntlLocale(locale), {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num)
  return `${symbol} ${formatted}`
}

/**
 * Formatea un porcentaje (recibe el valor ya expresado en puntos porcentuales,
 * por ejemplo `12.5` para 12,5 %).
 */
export function formatPercent(
  value: number,
  locale: Locale = defaultLocale,
  { signed = true }: { signed?: boolean } = {}
) {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: signed ? "exceptZero" : "auto",
  }).format(value / 100)
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Formatea una fecha con el locale activo. Las fechas sin hora (`YYYY-MM-DD`,
 * como las columnas `date` de MySQL) se interpretan en UTC para no correr el
 * día según la zona horaria del servidor.
 */
export function formatDate(
  value: Date | string | null | undefined,
  locale: Locale = defaultLocale,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }
) {
  if (value === null || value === undefined || value === "") return ""

  const intlLocale = toIntlLocale(locale)

  if (typeof value === "string" && DATE_ONLY_PATTERN.test(value)) {
    const [year, month, day] = value.split("-").map(Number)
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
      intlLocale,
      { ...options, timeZone: "UTC" }
    )
  }

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleDateString(intlLocale, options)
}
