import { render, cleanup } from "@testing-library/react"
import { describe, it, expect, vi, afterEach } from "vitest"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { usePathname } from "next/navigation"
import { DynamicBreadcrumb } from "./dynamic-breadcrumb"

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}))

const mockUsePathname = vi.mocked(usePathname)

function renderBreadcrumb(
  pathname: string,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  mockUsePathname.mockReturnValue(pathname)

  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <DynamicBreadcrumb />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("DynamicBreadcrumb (UI-08)", () => {
  it("translates known route segments", () => {
    const { getByText } = renderBreadcrumb("/bank-accounts/new-account")

    expect(getByText("Home")).toBeInTheDocument()
    expect(getByText("Bank Accounts")).toBeInTheDocument()
    expect(getByText("New Account")).toBeInTheDocument()
  })

  it("translates known route segments in Spanish", () => {
    const { getByText } = renderBreadcrumb(
      "/transactions/imports",
      es as typeof en,
      "es"
    )

    expect(getByText("Inicio")).toBeInTheDocument()
    expect(getByText("Transacciones")).toBeInTheDocument()
    expect(getByText("Importaciones")).toBeInTheDocument()
  })

  it("falls back to the humanized segment for dynamic names", () => {
    const { getByText } = renderBreadcrumb("/bank-accounts/my-savings")

    expect(getByText("My savings")).toBeInTheDocument()
  })
})
