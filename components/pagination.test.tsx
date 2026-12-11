import { render, cleanup, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import PaginationTable from "./pagination"

const { mockPush, mockSearchParams } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockSearchParams: { value: "" },
}))

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: mockPush })),
  useSearchParams: vi.fn(() => new URLSearchParams(mockSearchParams.value)),
}))

function renderPagination(
  props: React.ComponentProps<typeof PaginationTable>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <PaginationTable {...props} />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  mockSearchParams.value = ""
})

describe("PaginationTable (UI-15)", () => {
  it("renders the rows-per-page selector with the current page size", () => {
    renderPagination({
      page: 1,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    expect(screen.getByText("Rows per page")).toBeInTheDocument()
    expect(screen.getByRole("combobox")).toHaveTextContent("5")
  })

  it("disables the previous link on the first page", () => {
    renderPagination({
      page: 1,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    const previous = screen.getByRole("link", {
      name: /go to previous page/i,
    })

    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).toHaveAttribute("href", "/transactions?page=1&pageSize=5")
  })

  it("links to the previous page when not on the first page", () => {
    renderPagination({
      page: 3,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    const previous = screen.getByRole("link", {
      name: /go to previous page/i,
    })

    expect(previous).toHaveAttribute("aria-disabled", "false")
    expect(previous).toHaveAttribute("href", "/transactions?page=2&pageSize=5")
  })

  it("links to the next page while there are more results", () => {
    renderPagination({
      page: 1,
      pageSize: 10,
      hasMore: true,
      route: "/transactions",
    })

    const next = screen.getByRole("link", { name: /go to next page/i })

    expect(next).toHaveAttribute("aria-disabled", "false")
    expect(next).toHaveAttribute("href", "/transactions?page=2&pageSize=10")
  })

  it("disables the next link on the last page", () => {
    renderPagination({
      page: 2,
      pageSize: 10,
      hasMore: false,
      route: "/transactions",
    })

    const next = screen.getByRole("link", { name: /go to next page/i })

    expect(next).toHaveAttribute("aria-disabled", "true")
  })

  it("normalizes an invalid page to the first page", () => {
    renderPagination({
      page: 0,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    const previous = screen.getByRole("link", {
      name: /go to previous page/i,
    })

    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).toHaveAttribute("href", "/transactions?page=1&pageSize=5")
  })

  it("navigates to the first page when the page size changes", async () => {
    const user = userEvent.setup()
    renderPagination({
      page: 3,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    await user.click(screen.getByRole("combobox"))
    await user.click(await screen.findByRole("option", { name: "10" }))

    expect(mockPush).toHaveBeenCalledWith("/transactions?page=1&pageSize=10")
  })

  it("shows the filtered result count", () => {
    renderPagination({
      page: 1,
      pageSize: 5,
      hasMore: false,
      total: 12,
      route: "/transactions",
    })

    expect(screen.getByText("12 results")).toBeInTheDocument()
  })

  it("pluralizes the result count", () => {
    renderPagination({
      page: 1,
      pageSize: 5,
      hasMore: false,
      total: 1,
      route: "/transactions",
    })

    expect(screen.getByText("1 result")).toBeInTheDocument()
  })

  it("shows the empty count when the filters match nothing", () => {
    renderPagination({
      page: 1,
      pageSize: 5,
      hasMore: false,
      total: 0,
      route: "/transactions",
    })

    expect(screen.getByText("No results")).toBeInTheDocument()
  })

  it("omits the count when no total is provided", () => {
    renderPagination({
      page: 1,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    expect(screen.queryByText(/result/i)).not.toBeInTheDocument()
  })

  it("keeps the active filters when navigating between pages", () => {
    mockSearchParams.value = "q=super&type=expense&account=2&sort=amount_asc"

    renderPagination({
      page: 1,
      pageSize: 10,
      hasMore: true,
      route: "/transactions",
    })

    const next = screen.getByRole("link", { name: /go to next page/i })

    expect(next).toHaveAttribute(
      "href",
      "/transactions?q=super&type=expense&account=2&sort=amount_asc&page=2&pageSize=10"
    )
  })

  it("keeps the active filters when the page size changes", async () => {
    const user = userEvent.setup()
    mockSearchParams.value = "q=super&sort=amount_asc"
    renderPagination({
      page: 3,
      pageSize: 5,
      hasMore: true,
      route: "/transactions",
    })

    await user.click(screen.getByRole("combobox"))
    await user.click(await screen.findByRole("option", { name: "20" }))

    expect(mockPush).toHaveBeenCalledWith(
      "/transactions?q=super&sort=amount_asc&page=1&pageSize=20"
    )
  })

  it("renders the pagination in Spanish", () => {
    renderPagination(
      {
        page: 1,
        pageSize: 5,
        hasMore: true,
        total: 1,
        route: "/transactions",
      },
      es as typeof en,
      "es"
    )

    expect(screen.getByText("Filas por página")).toBeInTheDocument()
    expect(screen.getByText("1 resultado")).toBeInTheDocument()
  })
})
