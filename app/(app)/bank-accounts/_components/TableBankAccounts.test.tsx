import { render, cleanup, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { deleteBankAccount } from "@/server/bank-accounts/actions"
import { formatDate } from "@/lib/utils"
import type { BankAccounts } from "@/types/bank-accounts.types"
import { BankAccountsTable } from "./TableBankAccounts"

const { mockPush, mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ push: mockPush })),
}))

vi.mock("sonner", () => ({
  toast: { success: mockToastSuccess, error: mockToastError },
}))

const mockDeleteBankAccount = vi.mocked(deleteBankAccount)

const bankAccounts: BankAccounts[] = [
  {
    id: 1,
    accountName: "Savings",
    bankName: "Banco Atlántida",
    accountNumber: "123456789",
    accountEmail: "savings@example.com",
    bankAccountType: "savings",
    accountCurrency: "HNL",
    openingBalance: "1500.50",
    userId: 1,
    createdAt: new Date("2025-01-15T12:00:00Z"),
    updatedAt: null,
    deletedAt: null,
  },
]

function renderTable(
  data: BankAccounts[],
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <BankAccountsTable data={data} />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("BankAccountsTable (UI-11)", () => {
  it("renders the account rows with formatted values", () => {
    renderTable(bankAccounts)

    expect(screen.getByText("Savings")).toBeInTheDocument()
    expect(screen.getByText("Banco Atlántida")).toBeInTheDocument()
    expect(screen.getByText("123456789")).toBeInTheDocument()
    expect(screen.getByText("savings@example.com")).toBeInTheDocument()
    expect(screen.getByText("HNL")).toBeInTheDocument()
    expect(screen.getByText("L. 1,500.50")).toBeInTheDocument()
    expect(
      screen.getByText(formatDate(bankAccounts[0].createdAt, "en"))
    ).toBeInTheDocument()
  })

  it("shows the empty state when there are no accounts", () => {
    renderTable([])

    expect(
      screen.getByText(/there is not accounts created for this user/i)
    ).toBeInTheDocument()
  })

  it("navigates to the edit page from the actions menu", async () => {
    const user = userEvent.setup()
    renderTable(bankAccounts)

    await user.click(screen.getByRole("button", { name: /open menu/i }))
    await user.click(await screen.findByRole("menuitem", { name: /edit/i }))

    expect(mockPush).toHaveBeenCalledWith("/bank-accounts/Savings?id=1")
  })

  it("deletes the account from the actions menu", async () => {
    const user = userEvent.setup()
    renderTable(bankAccounts)

    mockDeleteBankAccount.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.bankAccounts.deleted",
      message: "Bank account deleted",
    })

    await user.click(screen.getByRole("button", { name: /open menu/i }))
    await user.click(await screen.findByRole("menuitem", { name: /delete/i }))
    await user.click(await screen.findByRole("button", { name: /delete/i }))

    await waitFor(() => expect(mockDeleteBankAccount).toHaveBeenCalledWith(1))
    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith("Bank account deleted")
    )
  })

  it("renders the table in Spanish", () => {
    renderTable([], es as typeof en, "es")

    expect(screen.getByText("Nombre de la cuenta")).toBeInTheDocument()
    expect(screen.getByText("Correo asociado")).toBeInTheDocument()
    expect(
      screen.getByText("No hay cuentas creadas para este usuario")
    ).toBeInTheDocument()
  })
})
