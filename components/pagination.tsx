"use client"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"

interface PaginationTableProps {
  page: number
  pageSize: number
  hasMore?: boolean
  /** Total de resultados del listado ya filtrado. */
  total?: number
  route: string
}

export default function PaginationTable({
  page,
  pageSize,
  hasMore,
  total,
  route,
}: PaginationTableProps) {
  const t = useTranslations("Common.pagination")
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentPage = isNaN(page) || page < 1 ? 1 : page
  const currentPageSize = isNaN(pageSize) ? 5 : pageSize

  /**
   * Conserva los filtros activos de la URL y solo reemplaza `page`/`pageSize`,
   * para que cambiar de página no pierda la búsqueda ni el orden.
   */
  const buildHref = (nextPage: number, nextPageSize: number) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "")
    params.delete("page")
    params.delete("pageSize")
    params.set("page", String(nextPage))
    params.set("pageSize", String(nextPageSize))
    const query = params.toString()

    return query ? `${route}?${query}` : route
  }

  const handlePageSizeChange = (value: string) => {
    router.push(buildHref(1, Number(value)))
  }
  const isFirstPage = currentPage <= 1
  const isLastPage = !hasMore
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Field orientation="horizontal" className="w-fit">
          <FieldLabel htmlFor="select-rows-per-page">
            {t("rowsPerPage")}
          </FieldLabel>
          <Select
            value={String(currentPageSize)}
            onValueChange={handlePageSizeChange}
          >
            <SelectTrigger className="w-20" id="select-rows-per-page">
              <SelectValue>{String(currentPageSize)}</SelectValue>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectGroup>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="30">30</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        {typeof total === "number" ? (
          <p
            className="text-sm text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            {t("total", { count: total })}
          </p>
        ) : null}
      </div>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              text={t("previous")}
              tabIndex={isFirstPage ? -1 : 0}
              aria-disabled={isFirstPage}
              className={
                isFirstPage
                  ? "pointer-events-none cursor-not-allowed opacity-50"
                  : ""
              }
              href={buildHref(
                currentPage <= 1 ? 1 : currentPage - 1,
                currentPageSize
              )}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              text={t("next")}
              href={buildHref(currentPage + 1, currentPageSize)}
              className={
                isLastPage
                  ? "pointer-events-none cursor-not-allowed opacity-50"
                  : ""
              }
              tabIndex={isLastPage ? -1 : 0}
              aria-disabled={isLastPage}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
