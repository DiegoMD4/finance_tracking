import { render, cleanup, screen } from "@testing-library/react"
import { describe, it, expect, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { ExpensesByCategoryChart } from "./ExpensesByCategoriesChart"

afterEach(() => {
  cleanup()
})

function renderChart(
  props: React.ComponentProps<typeof ExpensesByCategoryChart>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ExpensesByCategoryChart {...props} />
    </NextIntlClientProvider>
  )
}

describe("ExpensesByCategoryChart (UI-08)", () => {
  it("renders the card title and description", () => {
    renderChart({ data: [], currency: "HNL" })

    expect(screen.getByText("Expenses by category")).toBeInTheDocument()
    expect(
      screen.getByText(`Throughout ${new Date().getFullYear()}`)
    ).toBeInTheDocument()
  })

  it("shows the highest spending category in the footer", () => {
    const data = [
      {
        categoryName: "Groceries",
        categoryColor: "#64748b",
        categoryIcon: "shopping-cart",
        total_amount: 500,
      },
      {
        categoryName: "Rent",
        categoryColor: "#10b981",
        categoryIcon: "home",
        total_amount: 300,
      },
    ]

    const { container } = renderChart({ data, currency: "HNL" })

    const footer = container.querySelector('[data-slot="card-footer"]')
    expect(footer?.textContent).toContain("Groceries")
    expect(footer?.textContent).toContain("L. 500.00")
  })

  it("renders an empty state when data is null", () => {
    renderChart({ data: null, currency: "USD" })

    expect(screen.getByText("Expenses by category")).toBeInTheDocument()
    expect(
      screen.getByText("No expenses recorded this year")
    ).toBeInTheDocument()
  })

  it("renders the chart in Spanish", () => {
    renderChart({ data: [], currency: "HNL" }, es as typeof en, "es")

    expect(screen.getByText("Gastos por categoría")).toBeInTheDocument()
    expect(
      screen.getByText(`Durante ${new Date().getFullYear()}`)
    ).toBeInTheDocument()
    expect(
      screen.getByText("No hay gastos registrados este año")
    ).toBeInTheDocument()
  })
})
