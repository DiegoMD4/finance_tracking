import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TableCategories } from "./_components/TableCategories"
import Link from "next/link"
import CardCategories from "./_components/CardCategories"
import { getCategories } from "@/server/categories/queries"
import { getTranslations } from "next-intl/server"
import { ClearFiltersButton } from "@/components/filters/clear-filters-button"
import { FilterEmptyState } from "@/components/filters/filter-empty-state"
import { FilterSearch } from "@/components/filters/filter-search"
import {
  CATEGORY_FILTER_PARAMS,
  hasActiveCategoryFilters,
  parseCategoryFilters,
} from "@/lib/filters/categories"
import type { SearchParamsRecord } from "@/lib/filters/params"
export const dynamic = "force-dynamic"

interface CategoriesPageProps {
  searchParams: Promise<SearchParamsRecord>
}

export default async function CategoriesPage({
  searchParams,
}: CategoriesPageProps) {
  const t = await getTranslations("Categories")
  const tFilters = await getTranslations("Categories.filters")
  const params = await searchParams
  const filters = parseCategoryFilters(params)

  const [categories] = await Promise.all([getCategories(filters)])

  const items = categories.ok ? categories.data : []

  const showFilteredEmpty =
    categories.ok && items.length === 0 && hasActiveCategoryFilters(filters)

  return (
    <section>
      <header className={"flex flex-row justify-between"}>
        <h1>{t("title")}</h1>
        <Button asChild>
          <Link href="/categories/new-category" className="gap-x-2">
            <Plus size={16} />
            {t("new")}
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

      <p
        className="mt-4 min-h-5 text-sm text-muted-foreground tabular-nums"
        aria-live="polite"
      >
        {items.length > 0 ? t("resultsCount", { count: items.length }) : null}
      </p>

      {showFilteredEmpty ? (
        <FilterEmptyState
          title={t("empty.title")}
          description={t("empty.description")}
        >
          <ClearFiltersButton
            label={t("empty.clear")}
            params={CATEGORY_FILTER_PARAMS}
            variant="outline"
          />
        </FilterEmptyState>
      ) : (
        <div className="mt-6">
          <div className="block md:hidden">
            <CardCategories data={items} />
          </div>

          <div className="hidden md:block">
            <TableCategories data={items} />
          </div>
        </div>
      )}
    </section>
  )
}
