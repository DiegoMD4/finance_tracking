"use client"

import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, Rectangle, XAxis, YAxis } from "recharts"
import type { BarShapeProps } from "recharts"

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
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { getCategoryIcon } from "@/lib/category-icons"
import {
  formatCompactCurrency,
  formatCurrency,
  type Currency,
} from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { useLocale, useTranslations } from "next-intl"

export const description = "A horizontal bar chart"

interface ExpensesByCategoriesChartProps {
  data:
    | {
        categoryName: string
        categoryColor: string | null
        categoryIcon: string | null
        total_amount: number
      }[]
    | null
  currency: Currency
}

export function ExpensesByCategoryChart({
  data,
  currency,
}: ExpensesByCategoriesChartProps) {
  const t = useTranslations("Dashboard.expensesByCategory")
  const locale = useLocale()

  const chartConfig = {
    amount: {
      label: t("amount"),
    },
  } satisfies ChartConfig

  const newChartData = (data ?? []).map((item) => ({
    category: item.categoryName,
    amount: item.total_amount,
    icon: item.categoryIcon,
    fill: item.categoryColor ?? "var(--chart-1)",
  }))

  const isMobile = useIsMobile()
  const formatAxisAmount = (value: number | string) =>
    formatCompactCurrency(value, currency, locale)

  const renderCategoryTick = (props: {
    x: string | number
    y: string | number
    index: number
  }) => {
    const { x, y, index } = props
    const item = newChartData[index]
    if (!item) return null

    const Icon = getCategoryIcon(item.icon)
    const label =
      item.category && item.category.length > 16
        ? `${item.category.slice(0, 16)}…`
        : item.category

    return (
      <g transform={`translate(${x},${y})`}>
        <Icon
          x={isMobile ? -20 : -150}
          y={-8}
          width={16}
          height={16}
          color={item.fill}
        />
        {!isMobile && (
          <text
            x={-128}
            y={4}
            textAnchor="start"
            className="fill-foreground text-xs"
          >
            {label}
          </text>
        )}
      </g>
    )
  }

  const renderBarShape = (props: BarShapeProps) => {
    const { payload, ...rectangleProps } = props
    const fill = (payload as { fill?: string } | undefined)?.fill

    return <Rectangle {...rectangleProps} fill={fill} />
  }

  const topCategory =
    newChartData.length > 0
      ? newChartData.reduce(
          (max, item) =>
            Number(item.amount) > Number(max.amount) ? item : max,
          newChartData[0]
        )
      : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description", { year: new Date().getFullYear() })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-90 w-full"
        >
          <BarChart
            accessibilityLayer
            data={newChartData}
            layout="vertical"
            barSize={isMobile ? undefined : 30}
            margin={{
              left: 0,
            }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis
              type="number"
              dataKey="amount"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickCount={5}
              tickFormatter={formatAxisAmount}
            />
            <YAxis
              dataKey="category"
              type="category"
              tickLine={false}
              axisLine={false}
              interval={0}
              width={isMobile ? 28 : 160}
              tick={renderCategoryTick}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, _name, item) => (
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        {item.payload.category}
                      </span>
                      <span className="font-mono font-medium text-foreground">
                        {formatCurrency(value as number, currency, locale)}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Bar dataKey="amount" radius={5} shape={renderBarShape} />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        {topCategory ? (
          <>
            <div className="flex gap-2 leading-none font-medium">
              {t("topCategory", {
                category: topCategory.category,
                amount: formatCurrency(topCategory.amount, currency, locale),
              })}
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="leading-none text-muted-foreground">
              {t("showingTotal")}
            </div>
          </>
        ) : (
          <div className="leading-none text-muted-foreground">
            {t("empty")}
          </div>
        )}
      </CardFooter>
    </Card>
  )
}
