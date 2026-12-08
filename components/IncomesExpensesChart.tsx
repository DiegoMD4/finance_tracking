"use client"

import { TrendingDown, TrendingUp } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { formatCompactCurrency, formatCurrency } from "@/lib/utils"

export const description = "An area chart with a legend"

const MONTH_KEYS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const

interface IncomesExpensesChartProps {
  data: {
    year: number
    monthNumber: number
    month: string
    income: number
    expense: number
  }[]

  currency: "HNL" | "USD" | "EUR"
}

export function IncomesExpensesChart({
  data,
  currency,
}: IncomesExpensesChartProps) {
  const t = useTranslations("Dashboard.incomesExpenses")
  const tMonths = useTranslations("Dashboard.months")
  const locale = useLocale()

  const chartConfig = {
    income: {
      label: t("income"),
      color: "var(--color-emerald-500)",
    },
    expense: {
      label: t("expense"),
      color: "var(--chart-2)",
    },
  } satisfies ChartConfig

  const monthName = (monthNumber: number) =>
    tMonths(MONTH_KEYS[(monthNumber - 1) % 12])
  const monthAbbreviation = (value: string, index: number) => {
    const item = data[index]
    const name = item ? monthName(item.monthNumber) : String(value)
    return name.slice(0, 3)
  }

  const formatAmount = (value: number | string) =>
    formatCurrency(value, currency, locale)
  const formatAxisAmount = (value: number | string) =>
    formatCompactCurrency(value, currency, locale)
  const formatMonthLabel = (
    label: unknown,
    payload: readonly { payload?: unknown }[] | undefined
  ) => {
    const item = payload?.[0]?.payload as
      | { monthNumber?: number }
      | undefined
    return item?.monthNumber ? monthName(item.monthNumber) : String(label ?? "")
  }
  const totalIncome = data.reduce((sum, item) => sum + item.income, 0)
  const totalExpense = data.reduce((sum, item) => sum + item.expense, 0)
  const isPositive = totalIncome >= totalExpense
  const firstMonth = data[0]
  const lastMonth = data[data.length - 1]
  const rangeLabel =
    firstMonth && lastMonth
      ? firstMonth.year === lastMonth.year
        ? `${monthName(firstMonth.monthNumber)} - ${monthName(lastMonth.monthNumber)} ${lastMonth.year}`
        : `${monthName(firstMonth.monthNumber)} ${firstMonth.year} - ${monthName(lastMonth.monthNumber)} ${lastMonth.year}`
      : ""
  const [hiddenSeries, setHiddenSeries] = useState<{ [key: string]: boolean }>({
    income: false,
    expense: false,
  })

  const handleLegendClick = (dataKey: string) => {
    setHiddenSeries((prev) => ({
      ...prev,
      [dataKey]: !prev[dataKey],
    }))
  }
  /*   const savingRate =
    totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0
 */

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={monthAbbreviation}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickCount={3}
              tickFormatter={formatAxisAmount}
            />
            <ChartTooltip
              cursor={true}
              content={
                <ChartTooltipContent
                  valueFormatter={formatAmount}
                  labelFormatter={formatMonthLabel}
                />
              }
            />
            <Area
              dataKey="income"
              type="monotone"
              fill="var(--color-income)"
              fillOpacity={0.4}
              stroke="var(--color-income)"
              hide={hiddenSeries.income}
            />
            <Area
              dataKey="expense"
              type="monotone"
              fill="var(--color-expense)"
              fillOpacity={0.4}
              stroke="var(--color-expense)"
              hide={hiddenSeries.expense}
            />
            <ChartLegend
              content={
                <CustomLegend
                  hiddenSeries={hiddenSeries}
                  onLegendClick={handleLegendClick}
                  incomeLabel={t("income")}
                  expenseLabel={t("expense")}
                />
              }
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              {isPositive ? (
                <>
                  {t("positiveNet")}{" "}
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                </>
              ) : (
                <>
                  {t("expensesExceed")}{" "}
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </>
              )}
            </div>
            <div className="flex items-center gap-2 leading-none text-muted-foreground">
              {rangeLabel}
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}

function CustomLegend({
  hiddenSeries,
  onLegendClick,
  incomeLabel,
  expenseLabel,
}: {
  hiddenSeries: { [key: string]: boolean }
  onLegendClick: (dataKey: string) => void
  incomeLabel: string
  expenseLabel: string
}) {
  return (
    <div className="flex items-center justify-center gap-4 pt-3">
      <div
        onClick={() => onLegendClick("income")}
        className={`flex cursor-pointer items-center gap-1.5 transition-opacity ${
          hiddenSeries.income ? "line-through opacity-30" : "opacity-100"
        }`}
      >
        <span className="h-3 w-3 rounded-sm bg-(--color-income)" />
        <span className="text-sm font-medium">{incomeLabel}</span>
      </div>

      <div
        onClick={() => onLegendClick("expense")}
        className={`flex cursor-pointer items-center gap-1.5 transition-opacity ${
          hiddenSeries.expense ? "line-through opacity-30" : "opacity-100"
        }`}
      >
        <span className="h-3 w-3 rounded-sm bg-(--color-expense)" />
        <span className="text-sm font-medium">{expenseLabel}</span>
      </div>
    </div>
  )
}
