import { render, cleanup, screen } from "@testing-library/react"
import { describe, it, expect, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { ChartPieSimple } from "./pie-chart"

afterEach(() => {
  cleanup()
})

function renderChart(
  props: React.ComponentProps<typeof ChartPieSimple>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ChartPieSimple {...props} />
    </NextIntlClientProvider>
  )
}

describe("ChartPieSimple (UI-10)", () => {
  it("renders the card title", () => {
    renderChart({ data: [], currency: "HNL" })

    expect(screen.getByText("Funds distribution by account")).toBeInTheDocument()
  })

  it("maps account names into chart color variables", () => {
    const data = [
      { name: "Savings Account", type: "savings", value: 1000 },
      { name: "Checking", type: "checking", value: 500 },
    ]

    const { container } = renderChart({ data, currency: "HNL" })

    const style = container.querySelector("style")
    expect(style?.textContent).toContain("--color-savings-account")
    expect(style?.textContent).toContain("--color-checking")
  })

  it("renders the chart in Spanish", () => {
    renderChart({ data: [], currency: "HNL" }, es as typeof en, "es")

    expect(
      screen.getByText("Distribución de fondos por cuenta")
    ).toBeInTheDocument()
  })
})
