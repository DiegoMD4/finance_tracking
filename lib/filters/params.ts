/**
 * Helpers para convertir `searchParams` (strings sin confiar) en valores
 * tipados y acotados. Los filtros viven en la URL: un valor inválido se
 * descarta en silencio en lugar de romper la página.
 */

export type SearchParamsRecord = Record<string, string | string[] | undefined>

/** Query de listado ya normalizada: filtros + paginación. */
export interface ListQuery<TFilters> {
  filters: TFilters
  page: number
  pageSize: number
}

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 30] as const

export const DEFAULT_PAGE_SIZE = 5

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Primer valor no vacío de un param (repetido o no). */
export function firstParam(
  value: string | string[] | undefined
): string | undefined {
  const candidates = Array.isArray(value) ? value : [value]

  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue

    const trimmed = candidate.trim()

    if (trimmed.length > 0) return trimmed
  }

  return undefined
}

/**
 * Patrón `%texto%` para un `LIKE`, escapando los comodines que el usuario
 * podría haber escrito (`\`, `%`, `_`). MySQL usa `\` como escape por defecto.
 */
export function containsPattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`
}

/** Texto libre: trim y tope de longitud. */
export function parseText(
  value: string | string[] | undefined,
  maxLength = 100
): string | undefined {
  const text = firstParam(value)

  if (!text) return undefined

  return text.slice(0, maxLength)
}

export function parsePage(
  value: string | string[] | undefined,
  fallback = 1
): number {
  const parsed = Number(firstParam(value))

  if (!Number.isInteger(parsed) || parsed < 1) return fallback

  return parsed
}

/** Solo acepta los tamaños de página ofrecidos por la UI. */
export function parsePageSize(
  value: string | string[] | undefined,
  fallback = DEFAULT_PAGE_SIZE
): number {
  const parsed = Number(firstParam(value))

  return PAGE_SIZE_OPTIONS.includes(
    parsed as (typeof PAGE_SIZE_OPTIONS)[number]
  )
    ? parsed
    : fallback
}

/** Devuelve el valor solo si pertenece al conjunto permitido. */
export function parseEnum<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[]
): T | undefined {
  const raw = firstParam(value)

  if (!raw) return undefined

  return allowed.includes(raw as T) ? (raw as T) : undefined
}

/** Identificador numérico positivo. */
export function parseId(
  value: string | string[] | undefined
): number | undefined {
  const parsed = Number(firstParam(value))

  if (!Number.isInteger(parsed) || parsed < 1) return undefined

  return parsed
}

/** Monto no negativo, redondeado a 2 decimales. */
export function parseDecimal(
  value: string | string[] | undefined
): number | undefined {
  const raw = firstParam(value)

  if (!raw) return undefined

  const parsed = Number(raw)

  if (!Number.isFinite(parsed) || parsed < 0) return undefined

  return Math.round(parsed * 100) / 100
}

/** `YYYY-MM-DD` válido y existente (rechaza 2024-02-31). */
export function parseISODate(
  value: string | string[] | undefined
): string | undefined {
  const raw = firstParam(value)

  if (!raw || !ISO_DATE.test(raw)) return undefined

  const date = new Date(`${raw}T00:00:00.000Z`)

  if (Number.isNaN(date.getTime())) return undefined

  // `Date` normaliza días inexistentes; comparar la ida y vuelta los descarta.
  if (date.toISOString().slice(0, 10) !== raw) return undefined

  return raw
}

/**
 * Rango inclusivo. Si llegan invertidos se normalizan para que el usuario
 * nunca vea "sin resultados" por haber escrito los extremos al revés.
 */
export function parseISODateRange(
  fromValue: string | string[] | undefined,
  toValue: string | string[] | undefined
): { from?: string; to?: string } {
  let from = parseISODate(fromValue)
  let to = parseISODate(toValue)

  if (from && to && from > to) {
    ;[from, to] = [to, from]
  }

  return { from, to }
}

/** Igual que `parseISODateRange` pero con montos. */
export function parseDecimalRange(
  minValue: string | string[] | undefined,
  maxValue: string | string[] | undefined
): { min?: number; max?: number } {
  let min = parseDecimal(minValue)
  let max = parseDecimal(maxValue)

  if (min !== undefined && max !== undefined && min > max) {
    ;[min, max] = [max, min]
  }

  return { min, max }
}
