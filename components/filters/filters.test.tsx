import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import { ClearFiltersButton } from "./clear-filters-button"
import { FilterAmountRange } from "./filter-amount-range"
import { FilterDateRange } from "./filter-date-range"
import { FilterPopover } from "./filter-popover"
import { FilterSearch } from "./filter-search"
import { FilterSelect } from "./filter-select"
import { FilterSheet } from "./filter-sheet"

const { mockReplace } = vi.hoisted(() => ({ mockReplace: vi.fn() }))

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => "/transactions",
}))

function renderWithIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      {ui}
    </NextIntlClientProvider>
  )
}

beforeEach(() => {
  window.history.replaceState({}, "", "/transactions")
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("FilterSearch", () => {
  it("writes the debounced text to the URL", async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <FilterSearch
        label="Search transactions"
        placeholder="Search"
        clearLabel="Clear search"
        delay={0}
      />
    )

    await user.type(screen.getByRole("searchbox"), "coffee")

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith("/transactions?q=coffee", {
        scroll: false,
      })
    )
  })

  it("keeps the other filters and returns to the first page", async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, "", "/transactions?type=expense&page=2")
    renderWithIntl(
      <FilterSearch
        label="Search transactions"
        placeholder="Search"
        clearLabel="Clear search"
        delay={0}
      />
    )

    await user.type(screen.getByRole("searchbox"), "coffee")

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        "/transactions?type=expense&q=coffee",
        { scroll: false }
      )
    )
  })

  it("clears the search parameter", async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, "", "/transactions?q=coffee&type=expense")
    renderWithIntl(
      <FilterSearch
        label="Search transactions"
        placeholder="Search"
        clearLabel="Clear search"
        value="coffee"
      />
    )

    await user.click(screen.getByRole("button", { name: "Clear search" }))

    expect(mockReplace).toHaveBeenCalledWith("/transactions?type=expense", {
      scroll: false,
    })
  })
})

describe("FilterSelect", () => {
  const options = [
    { value: "income", label: "Income" },
    { value: "expense", label: "Expense" },
  ]

  it("sets the selected value", async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, "", "/transactions?page=2")
    renderWithIntl(
      <FilterSelect
        param="type"
        label="Type"
        allLabel="All types"
        options={options}
      />
    )

    await user.click(screen.getByRole("combobox", { name: "Type" }))
    await user.click(await screen.findByRole("option", { name: "Expense" }))

    expect(mockReplace).toHaveBeenCalledWith("/transactions?type=expense", {
      scroll: false,
    })
  })

  it("removes the parameter when the all option is picked", async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, "", "/transactions?type=expense")
    renderWithIntl(
      <FilterSelect
        param="type"
        label="Type"
        allLabel="All types"
        options={options}
        value="expense"
      />
    )

    await user.click(screen.getByRole("combobox", { name: "Type" }))
    await user.click(await screen.findByRole("option", { name: "All types" }))

    expect(mockReplace).toHaveBeenCalledWith("/transactions", {
      scroll: false,
    })
  })

  it("locks to a value when there is no all option", async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, "", "/transactions?page=2")
    renderWithIntl(
      <FilterSelect
        param="sort"
        label="Sort by"
        options={[
          { value: "date_desc", label: "Newest first" },
          { value: "amount_desc", label: "Highest amount" },
        ]}
      />
    )

    const trigger = screen.getByRole("combobox", { name: "Sort by" })

    expect(trigger).toHaveTextContent("Newest first")

    await user.click(trigger)
    expect(
      screen.queryByRole("option", { name: "All" })
    ).not.toBeInTheDocument()
    await user.click(
      await screen.findByRole("option", { name: "Highest amount" })
    )

    expect(mockReplace).toHaveBeenCalledWith("/transactions?sort=amount_desc", {
      scroll: false,
    })
  })
})

describe("FilterAmountRange", () => {
  it("commits the minimum on blur", async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, "", "/transactions?page=3")
    renderWithIntl(
      <FilterAmountRange
        label="Amount"
        minLabel="Min"
        maxLabel="Max"
        clearLabel="Clear amount"
      />
    )

    const min = screen.getByLabelText("Min")
    await user.type(min, "10")
    await user.tab()

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith("/transactions?min=10", {
        scroll: false,
      })
    )
  })

  it("normalizes an inverted range", async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <FilterAmountRange
        label="Amount"
        minLabel="Min"
        maxLabel="Max"
        clearLabel="Clear amount"
      />
    )

    await user.type(screen.getByLabelText("Min"), "100")
    await user.type(screen.getByLabelText("Max"), "50")
    await user.tab()

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith("/transactions?min=50&max=100", {
        scroll: false,
      })
    )
  })
})

describe("FilterDateRange", () => {
  it("shows the selected range and clears it", async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <FilterDateRange
        from="2026-01-01"
        to="2026-01-31"
        label="Date range"
        anyLabel="Any date"
        clearLabel="Clear dates"
      />
    )

    const trigger = screen.getByRole("button", { name: /Date range/ })

    expect(trigger).toHaveTextContent("Jan 1, 2026 – Jan 31, 2026")

    await user.click(trigger)
    await user.click(await screen.findByRole("button", { name: "Clear dates" }))

    expect(mockReplace).toHaveBeenCalledWith("/transactions", {
      scroll: false,
    })
  })

  it("shows the placeholder when there is no range", () => {
    renderWithIntl(
      <FilterDateRange
        label="Date range"
        anyLabel="Any date"
        clearLabel="Clear dates"
      />
    )

    expect(
      screen.getByRole("button", { name: /Date range/ })
    ).toHaveTextContent("Any date")
  })
})

describe("FilterPopover", () => {
  it("shows the active filter count and its content", async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <FilterPopover label="More filters" activeCount={2}>
        <span>Extra filters</span>
      </FilterPopover>
    )

    const trigger = screen.getByRole("button", { name: /More filters/ })

    expect(trigger).toHaveTextContent("2")

    await user.click(trigger)

    expect(await screen.findByText("Extra filters")).toBeInTheDocument()
  })

  it("omits the badge when no extra filter is active", () => {
    renderWithIntl(
      <FilterPopover label="More filters">
        <span>Extra filters</span>
      </FilterPopover>
    )

    expect(
      screen.getByRole("button", { name: "More filters" })
    ).not.toHaveTextContent("0")
  })
})

describe("FilterSheet", () => {
  it("opens the bottom sheet with its filters", async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <FilterSheet
        label="Filters"
        activeCount={1}
        title="Filter transactions"
        footerLabel="Done"
      >
        <span>Sheet filters</span>
      </FilterSheet>
    )

    await user.click(screen.getByRole("button", { name: /Filters/ }))

    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Filter transactions")).toBeInTheDocument()
    expect(screen.getByText("Sheet filters")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument()
  })

  it("renders the secondary action in the footer", async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <FilterSheet
        label="Filters"
        title="Filter transactions"
        footerLabel="Done"
        secondaryAction={<button type="button">Clear all</button>}
      >
        <span>Sheet filters</span>
      </FilterSheet>
    )

    await user.click(screen.getByRole("button", { name: "Filters" }))

    expect(
      await screen.findByRole("button", { name: "Clear all" })
    ).toBeInTheDocument()
  })
})

describe("ClearFiltersButton", () => {
  it("removes the filter params, resets the page and keeps the page size", async () => {
    const user = userEvent.setup()
    window.history.replaceState(
      {},
      "",
      "/transactions?q=coffee&type=expense&page=2&pageSize=10"
    )
    renderWithIntl(
      <ClearFiltersButton label="Clear all filters" params={["q", "type"]} />
    )

    await user.click(screen.getByRole("button", { name: "Clear all filters" }))

    expect(mockReplace).toHaveBeenCalledWith("/transactions?pageSize=10", {
      scroll: false,
    })
  })
})
