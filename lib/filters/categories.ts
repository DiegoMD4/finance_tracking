import type { CategoryFilters } from "@/types/categories.types"
import { firstParam, parseText, type SearchParamsRecord } from "./params"

/** Parámetros de la URL que forman el filtro del listado. */
export const CATEGORY_FILTER_PARAMS = ["q"] as const

export function parseCategoryFilters(
  params: SearchParamsRecord
): CategoryFilters {
  return { q: parseText(params.q, 100) }
}

export function hasActiveCategoryFilters(filters: CategoryFilters): boolean {
  return filters.q !== undefined
}

export function categoryFiltersToParams(
  filters: CategoryFilters
): Record<string, string> {
  const params: Record<string, string> = {}
  const q = firstParam(filters.q)

  if (q) params.q = q

  return params
}
