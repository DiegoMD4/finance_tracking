import type {
  TransactionFilters,
  TransactionSort,
  TransactionType,
} from "@/types/transactions.types"
import {
  parseDecimalRange,
  parseEnum,
  parseISODateRange,
  parseId,
  parsePage,
  parsePageSize,
  parseText,
  firstParam,
  type ListQuery,
  type SearchParamsRecord,
} from "./params"

export const TRANSACTION_SORTS = [
  "date_desc",
  "date_asc",
  "amount_desc",
  "amount_asc",
] as const

export const TRANSACTION_TYPES = ["income", "expense"] as const

export const CURRENCY_CODES = ["HNL", "USD", "EUR"] as const

export const DEFAULT_TRANSACTION_SORT: TransactionSort = "date_desc"

/** Parámetros de la URL que forman el filtro del listado. */
export const TRANSACTION_FILTER_PARAMS = [
  "q",
  "type",
  "account",
  "category",
  "from",
  "to",
  "min",
  "max",
  "currency",
  "sort",
] as const

export function parseTransactionQuery(
  params: SearchParamsRecord
): ListQuery<TransactionFilters> {
  const { from, to } = parseISODateRange(params.from, params.to)
  const { min, max } = parseDecimalRange(params.min, params.max)

  const filters: TransactionFilters = {
    q: parseText(params.q, 100),
    type: parseEnum<TransactionType>(params.type, TRANSACTION_TYPES),
    accountId: parseId(params.account),
    categoryId: parseId(params.category),
    from,
    to,
    minAmount: min,
    maxAmount: max,
    currency: parseEnum(params.currency, CURRENCY_CODES),
    sort:
      parseEnum<TransactionSort>(params.sort, TRANSACTION_SORTS) ??
      DEFAULT_TRANSACTION_SORT,
  }

  return {
    filters,
    page: parsePage(params.page),
    pageSize: parsePageSize(params.pageSize),
  }
}

export function hasActiveTransactionFilters(
  filters: TransactionFilters
): boolean {
  return Object.entries(filters).some(([key, value]) =>
    key === "sort" ? value !== DEFAULT_TRANSACTION_SORT : value !== undefined
  )
}

/** Query string para links internos (paginar) preservando los filtros. */
export function transactionFiltersToParams(
  filters: TransactionFilters
): Record<string, string> {
  const params: Record<string, string> = {}

  const q = firstParam(filters.q)
  if (q) params.q = q
  if (filters.type) params.type = filters.type
  if (filters.accountId) params.account = String(filters.accountId)
  if (filters.categoryId) params.category = String(filters.categoryId)
  if (filters.from) params.from = filters.from
  if (filters.to) params.to = filters.to
  if (filters.minAmount !== undefined) params.min = String(filters.minAmount)
  if (filters.maxAmount !== undefined) params.max = String(filters.maxAmount)
  if (filters.currency) params.currency = filters.currency
  if (filters.sort !== DEFAULT_TRANSACTION_SORT) params.sort = filters.sort

  return params
}
