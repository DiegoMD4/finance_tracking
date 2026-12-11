import { Button } from "@/components/ui/button"
import { BankAccountsTable } from "./_components/TableBankAccounts"
import Link from "next/link"
import { Plus } from "lucide-react"
import { getTranslations } from "next-intl/server"

import BankAccountsCard from "./_components/CardBanksAccount"
import { getBankAccountsPaginated } from "../../../server/bank-accounts/queries"
import PaginationTable from "@/components/pagination"
import { ClearFiltersButton } from "@/components/filters/clear-filters-button"
import { FilterEmptyState } from "@/components/filters/filter-empty-state"
import { FilterSearch } from "@/components/filters/filter-search"
import {
  BANK_ACCOUNT_FILTER_PARAMS,
  hasActiveBankAccountFilters,
  parseBankAccountQuery,
} from "@/lib/filters/bank-accounts"
import type { SearchParamsRecord } from "@/lib/filters/params"
export const revalidate = 60

interface BankAccountsPageProps {
  searchParams: Promise<SearchParamsRecord>
}

export default async function BankAccountsPage({
  searchParams,
}: BankAccountsPageProps) {
  const t = await getTranslations("BankAccounts")
  const tFilters = await getTranslations("BankAccounts.filters")
  const params = await searchParams
  const { filters, page, pageSize } = parseBankAccountQuery(params)

  const bankAccounts = await getBankAccountsPaginated({
    filters,
    page,
    pageSize,
  })

  const { items, hasMore, total } = bankAccounts.ok
    ? bankAccounts.data
    : { items: [], hasMore: true, total: 0 }

  const showFilteredEmpty =
    bankAccounts.ok &&
    items.length === 0 &&
    total === 0 &&
    hasActiveBankAccountFilters(filters)

  return (
    <section>
      <header className={"flex flex-row justify-between"}>
        <h1>{t("title")}</h1>
        <Button asChild>
          <Link href="bank-accounts/new-account" className="gap-x-2">
            <Plus size={16} />
            {t("add")}
          </Link>
        </Button>
      </header>

      <div className="mt-6 md:max-w-sm">
        <FilterSearch
          label={tFilters("searchLabel")}
          placeholder={tFilters("searchPlaceholder")}
          clearLabel={tFilters("clearSearch")}
          value={filters.q}
        />
      </div>

      <div className="mt-6">
        {showFilteredEmpty ? (
          <FilterEmptyState
            title={t("empty.title")}
            description={t("empty.description")}
          >
            <ClearFiltersButton
              label={t("empty.clear")}
              params={BANK_ACCOUNT_FILTER_PARAMS}
              variant="outline"
            />
          </FilterEmptyState>
        ) : (
          <>
            <div className="block md:hidden">
              <BankAccountsCard data={items} />
            </div>
            <div className="hidden md:block">
              <BankAccountsTable data={items} />
            </div>

            <div className="mt-4">
              <PaginationTable
                page={page}
                pageSize={pageSize}
                hasMore={hasMore}
                total={total}
                route="/bank-accounts"
              />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
