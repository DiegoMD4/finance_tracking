"use client"

import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

interface ErrorBannerProps {
  errors: Array<{ query: string; message: string }>
}

const QUERY_KEYS = {
  monthlyFinancials: "monthlyFinancials",
  netBalance: "netBalance",
  monthlyPace: "monthlyPace",
  fundsDistribution: "fundsDistribution",
  expensesByCategories: "expensesByCategories",
} as const

type QueryKey = keyof typeof QUERY_KEYS

export function ErrorBanner({ errors }: ErrorBannerProps) {
  const router = useRouter()
  const t = useTranslations("Dashboard.errorBanner")

  const failedQueries = errors
    .map((error) => {
      const key = QUERY_KEYS[error.query as QueryKey] ?? "unknown"
      return t(`queries.${key}`)
    })
    .join(", ")

  return (
    <div
      role="alert"
      className="rounded-lg border border-red-500 bg-red-50 p-4 text-red-900 mb-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{t("title")}</h3>
          <p className="text-xs mt-1">
            {t("description", { queries: failedQueries })}
          </p>
        </div>
        <button
          onClick={() => router.refresh()}
          className="inline-flex items-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
          type="button"
        >
          {t("retry")}
        </button>
      </div>
    </div>
  )
}
