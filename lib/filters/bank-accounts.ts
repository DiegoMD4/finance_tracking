import type { BankAccountFilters } from "@/types/bank-accounts.types"
import {
  firstParam,
  parsePage,
  parsePageSize,
  parseText,
  type ListQuery,
  type SearchParamsRecord,
} from "./params"

/** Parámetros de la URL que forman el filtro del listado. */
export const BANK_ACCOUNT_FILTER_PARAMS = ["q"] as const

export function parseBankAccountQuery(
  params: SearchParamsRecord
): ListQuery<BankAccountFilters> {
  return {
    filters: { q: parseText(params.q, 100) },
    page: parsePage(params.page),
    pageSize: parsePageSize(params.pageSize),
  }
}

export function hasActiveBankAccountFilters(
  filters: BankAccountFilters
): boolean {
  return filters.q !== undefined
}

export function bankAccountFiltersToParams(
  filters: BankAccountFilters
): Record<string, string> {
  const params: Record<string, string> = {}
  const q = firstParam(filters.q)

  if (q) params.q = q

  return params
}
