import { Button } from "@/components/ui/button"
import { History, Plus } from "lucide-react"
import { TransactionsTable } from "./_components/TransactionsTable"
import Link from "next/link"
import TransactionsCard from "./_components/TransactionsCard"
import { getTransactionsPaginated } from "../../../server/transactions/queries"
import { getBankAccounts } from "../../../server/bank-accounts/queries"
import { getCategories } from "../../../server/categories/queries"
import { getSessionUserInfo } from "../../../server/session"
import PaginationTable from "@/components/pagination"
import { ClearFiltersButton } from "@/components/filters/clear-filters-button"
import { FilterEmptyState } from "@/components/filters/filter-empty-state"
import { getTranslations } from "next-intl/server"
import {
  hasActiveTransactionFilters,
  parseTransactionQuery,
  TRANSACTION_FILTER_PARAMS,
} from "@/lib/filters/transactions"
import type { SearchParamsRecord } from "@/lib/filters/params"
import { TransactionsFilters } from "./_components/TransactionsFilters"
export const revalidate = 60

interface TransactionPageProps {
  searchParams: Promise<SearchParamsRecord>
}

export default async function TransactionsPage({
  searchParams,
}: TransactionPageProps) {
  const t = await getTranslations("Transactions")
  const params = await searchParams
  const { filters, page, pageSize } = parseTransactionQuery(params)

  const [transactions, accounts, categories, session] = await Promise.all([
    getTransactionsPaginated({ filters, page, pageSize }),
    getBankAccounts(),
    getCategories(),
    getSessionUserInfo(),
  ])

  const { items, hasMore, total } = transactions.ok
    ? transactions.data
    : { items: [], hasMore: true, total: 0 }

  const accountOptions = accounts.ok
    ? accounts.data.map(({ id, accountName }) => ({ id, accountName }))
    : []

  const categoryOptions = categories.ok
    ? categories.data.map(({ categoryId, name }) => ({ categoryId, name }))
    : []

  const defaultCurrency =
    session.status === "authenticated" ? session.user.defaultCurrency : "HNL"

  const showFilteredEmpty =
    transactions.ok &&
    items.length === 0 &&
    total === 0 &&
    hasActiveTransactionFilters(filters)

  return (
    <section>
      <header className="flex flex-wrap items-center justify-between gap-y-3">
        <h1>{t("title")}</h1>
        <div className="flex flex-row flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/transactions/imports" className="gap-x-2">
              <History size={16} />
              {t("importHistory")}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/transactions/new-transaction" className="gap-x-2">
              <Plus size={16} />
              {t("newTransaction")}
            </Link>
          </Button>
        </div>
      </header>

      <TransactionsFilters
        filters={filters}
        accounts={accountOptions}
        categories={categoryOptions}
        defaultCurrency={defaultCurrency}
      />

      <div className="mt-6">
        {showFilteredEmpty ? (
          <FilterEmptyState
            title={t("empty.title")}
            description={t("empty.description")}
          >
            <ClearFiltersButton
              label={t("empty.clear")}
              params={TRANSACTION_FILTER_PARAMS}
              variant="outline"
            />
          </FilterEmptyState>
        ) : (
          <>
            <div className="block md:hidden">
              <TransactionsCard data={items} />
            </div>

            <div className="hidden md:block">
              <TransactionsTable data={items} />
            </div>

            <div className="mt-4">
              <PaginationTable
                page={page}
                pageSize={pageSize}
                hasMore={hasMore}
                total={total}
                route="/transactions"
              />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
