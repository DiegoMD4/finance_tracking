import { render, cleanup, screen } from "@testing-library/react"
import { describe, it, expect, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { IncomesExpensesChart } from "./IncomesExpensesChart"

afterEach(() => {
  cleanup()
})

const currentYear = new Date().getFullYear()

const data = [
  {
    year: currentYear,
    monthNumber: 1,
    month: "January",
    income: 1000,
    expense: 500,
  },
  {
    year: currentYear,
    monthNumber: 2,
    month: "February",
    income: 800,
    expense: 900,
  },
]

function renderChart(
  props: React.ComponentProps<typeof IncomesExpensesChart>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <IncomesExpensesChart {...props} />
    </NextIntlClientProvider>
  )
}

describe("IncomesExpensesChart (UI-09)", () => {
  it("renders the card title and description", () => {
    renderChart({ data, currency: "HNL" })

    expect(screen.getByText("Incomes vs Expenses")).toBeInTheDocument()
    expect(
      screen.getByText(/Comparison between incomes and expenses/i)
    ).toBeInTheDocument()
  })

  it("shows a positive net balance when incomes exceed expenses", () => {
    renderChart({ data, currency: "HNL" })

    expect(
      screen.getByText(/Positive net balance for this period/i)
    ).toBeInTheDocument()
  })

  it("shows a negative message when expenses exceed incomes", () => {
    const negativeData = [
      {
        year: currentYear,
        monthNumber: 1,
        month: "January",
        income: 100,
        expense: 500,
      },
      {
        year: currentYear,
        monthNumber: 2,
        month: "February",
        income: 200,
        expense: 600,
      },
    ]

    renderChart({ data: negativeData, currency: "USD" })

    expect(screen.getByText(/Expenses exceed revenue/i)).toBeInTheDocument()
  })

  it("shows the covered month range in the footer", () => {
    renderChart({ data, currency: "HNL" })

    expect(
      screen.getByText(`January - February ${currentYear}`)
    ).toBeInTheDocument()
  })

  it("shows both years when the range crosses a year boundary", () => {
    const crossYearData = [
      {
        year: 2025,
        monthNumber: 12,
        month: "December",
        income: 100,
        expense: 50,
      },
      {
        year: 2026,
        monthNumber: 1,
        month: "January",
        income: 200,
        expense: 80,
      },
    ]

    renderChart({ data: crossYearData, currency: "HNL" })

    expect(screen.getByText("December 2025 - January 2026")).toBeInTheDocument()
  })

  it("renders the chart in Spanish with translated month names", () => {
    renderChart({ data, currency: "HNL" }, es as typeof en, "es")

    expect(screen.getByText("Ingresos vs Gastos")).toBeInTheDocument()
    expect(
      screen.getByText(/Balance neto positivo para este período/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(`enero - febrero ${currentYear}`)
    ).toBeInTheDocument()
  })
})
