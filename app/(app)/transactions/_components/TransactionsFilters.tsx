import { FilterAmountRange } from "@/components/filters/filter-amount-range"
import { ClearFiltersButton } from "@/components/filters/clear-filters-button"
import { FilterDateRange } from "@/components/filters/filter-date-range"
import { FilterPopover } from "@/components/filters/filter-popover"
import { FilterSearch } from "@/components/filters/filter-search"
import {
  FilterSelect,
  type FilterOption,
} from "@/components/filters/filter-select"
import { FilterSheet } from "@/components/filters/filter-sheet"
import {
  CURRENCY_CODES,
  DEFAULT_TRANSACTION_SORT,
  TRANSACTION_FILTER_PARAMS,
  TRANSACTION_TYPES,
} from "@/lib/filters/transactions"
import type { TransactionFilters } from "@/types/transactions.types"
import { getTranslations } from "next-intl/server"
import type { ReactNode } from "react"

interface TransactionsFiltersProps {
  filters: TransactionFilters
  accounts: { id: number; accountName: string | null }[]
  categories: { categoryId: number; name: string }[]
  /** Moneda en la que se expresa el rango de monto. */
  defaultCurrency: string
}

/** Etiqueta visible para los filtros que no la traen en el propio control. */
function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium">{label}</span>
      {children}
    </div>
  )
}

/**
 * Barra de filtros del listado. En escritorio los filtros rápidos quedan
 * inline y los secundarios viven en un popover; en móvil todo entra en una
 * hoja inferior para no apretar la fila.
 */
export async function TransactionsFilters({
  filters,
  accounts,
  categories,
  defaultCurrency,
}: TransactionsFiltersProps) {
  const t = await getTranslations("Transactions.filters")
  const tTypes = await getTranslations("Transactions.types")

  const typeOptions: FilterOption[] = TRANSACTION_TYPES.map((value) => ({
    value,
    label: tTypes(value),
  }))

  const accountOptions: FilterOption[] = accounts.map((account) => ({
    value: String(account.id),
    label: account.accountName?.trim() || t("unnamedAccount"),
  }))

  const categoryOptions: FilterOption[] = categories.map((category) => ({
    value: String(category.categoryId),
    label: category.name,
  }))

  const currencyOptions: FilterOption[] = CURRENCY_CODES.map((value) => ({
    value,
    label: value,
  }))

  const sortOptions: FilterOption[] = [
    { value: "date_desc", label: t("sortOptions.date_desc") },
    { value: "date_asc", label: t("sortOptions.date_asc") },
    { value: "amount_desc", label: t("sortOptions.amount_desc") },
    { value: "amount_asc", label: t("sortOptions.amount_asc") },
  ]

  const secondaryCount =
    (filters.categoryId ? 1 : 0) +
    (filters.minAmount !== undefined || filters.maxAmount !== undefined
      ? 1
      : 0) +
    (filters.currency ? 1 : 0) +
    (filters.sort !== DEFAULT_TRANSACTION_SORT ? 1 : 0)

  const totalCount =
    (filters.q ? 1 : 0) +
    (filters.type ? 1 : 0) +
    (filters.accountId ? 1 : 0) +
    (filters.from || filters.to ? 1 : 0) +
    secondaryCount

  const typeSelect = (className?: string) => (
    <FilterSelect
      param="type"
      label={t("type")}
      allLabel={t("allTypes")}
      options={typeOptions}
      value={filters.type}
      className={className}
    />
  )

  const accountSelect = (className?: string) => (
    <FilterSelect
      param="account"
      label={t("account")}
      allLabel={t("allAccounts")}
      options={accountOptions}
      value={filters.accountId ? String(filters.accountId) : undefined}
      className={className}
    />
  )

  const categorySelect = (className?: string) => (
    <FilterSelect
      param="category"
      label={t("category")}
      allLabel={t("allCategories")}
      options={categoryOptions}
      value={filters.categoryId ? String(filters.categoryId) : undefined}
      className={className}
    />
  )

  const currencySelect = (className?: string) => (
    <FilterSelect
      param="currency"
      label={t("currency")}
      allLabel={t("allCurrencies")}
      options={currencyOptions}
      value={filters.currency}
      className={className}
    />
  )

  const sortSelect = (className?: string) => (
    <FilterSelect
      param="sort"
      label={t("sort")}
      options={sortOptions}
      value={filters.sort}
      className={className}
    />
  )

  const dateRange = (
    <FilterDateRange
      from={filters.from}
      to={filters.to}
      label={t("dates")}
      anyLabel={t("anyDate")}
      clearLabel={t("clearDates")}
    />
  )

  const amountRange = (
    <FilterAmountRange
      min={filters.minAmount}
      max={filters.maxAmount}
      label={t("amount", { currency: defaultCurrency })}
      minLabel={t("minAmount")}
      maxLabel={t("maxAmount")}
      clearLabel={t("clearAmount")}
    />
  )

  const clearFilters = (className?: string) => (
    <ClearFiltersButton
      label={t("clearAll")}
      params={TRANSACTION_FILTER_PARAMS}
      className={className}
    />
  )

  return (
    <div className="mt-6 flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
      <div className="flex items-center gap-2">
        <FilterSearch
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          clearLabel={t("clearSearch")}
          value={filters.q}
          className="md:w-72"
        />
        <FilterSheet
          label={t("filters")}
          activeCount={totalCount}
          title={t("title")}
          description={t("description")}
          footerLabel={t("done")}
          secondaryAction={
            totalCount > 0 ? (
              <ClearFiltersButton
                label={t("clearAll")}
                params={TRANSACTION_FILTER_PARAMS}
                variant="outline"
                className="w-full"
              />
            ) : undefined
          }
          className="shrink-0 md:hidden"
        >
          <Labelled label={t("type")}>{typeSelect()}</Labelled>
          <Labelled label={t("account")}>{accountSelect()}</Labelled>
          <Labelled label={t("category")}>{categorySelect()}</Labelled>
          <Labelled label={t("dates")}>{dateRange}</Labelled>
          {amountRange}
          <Labelled label={t("currency")}>{currencySelect()}</Labelled>
          <Labelled label={t("sort")}>{sortSelect()}</Labelled>
        </FilterSheet>
      </div>
      <div className="hidden flex-wrap items-center gap-2 md:flex">
        {typeSelect()}
        {accountSelect()}
        {dateRange}
        <FilterPopover
          label={t("moreFilters")}
          activeCount={secondaryCount}
          align="end"
        >
          <Labelled label={t("category")}>
            {categorySelect("md:w-full")}
          </Labelled>
          {amountRange}
          <Labelled label={t("currency")}>
            {currencySelect("md:w-full")}
          </Labelled>
          <Labelled label={t("sort")}>{sortSelect("md:w-full")}</Labelled>
        </FilterPopover>
        {totalCount > 0 ? clearFilters("px-2 text-muted-foreground") : null}
      </div>
    </div>
  )
}
