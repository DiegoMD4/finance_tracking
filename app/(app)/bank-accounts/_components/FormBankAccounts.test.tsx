import { render, cleanup, fireEvent, waitFor, within, screen } from "@testing-library/react"
import { describe, it, expect, vi, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { createBankAccount } from "@/server/bank-accounts/actions"
import FormBankAccounts from "./FormBankAccounts"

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

const mockCreateBankAccount = vi.mocked(createBankAccount)

function renderForm(
  props?: React.ComponentProps<typeof FormBankAccounts>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <FormBankAccounts {...props} />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("FormBankAccounts (UI-01)", () => {
  it("renders all expected fields", () => {
    renderForm()

    expect(document.getElementById("checkout-bank-name")).toBeInTheDocument()
    expect(document.getElementById("checkout-account-name")).toBeInTheDocument()
    expect(document.getElementById("checkout-currency")).toBeInTheDocument()
    expect(document.getElementById("checkout-balance")).toBeInTheDocument()
    expect(within(document.body).getByRole("button", { name: /submit/i })).toBeInTheDocument()
  })

  it("submits successfully, shows toast and redirects", async () => {
    const { container } = renderForm()

    fireEvent.change(document.getElementById("checkout-bank-name") as Element, { target: { value: "Banco Atlántida" } })
    fireEvent.change(document.getElementById("checkout-account-name") as Element, { target: { value: "Savings" } })
    fireEvent.change(document.getElementById("checkout-currency") as Element, { target: { value: "HNL" } })
    fireEvent.change(document.getElementById("checkout-balance") as Element, { target: { value: "1000" } })

    mockCreateBankAccount.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.bankAccounts.created",
      message: "New bank account added successfully",
      fields: {} as Record<string, string>,
    } as Awaited<ReturnType<typeof createBankAccount>>)

    const form = container.querySelector("form") as HTMLFormElement
    fireEvent.submit(form)

    await waitFor(() => expect(mockCreateBankAccount).toHaveBeenCalled())
    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith(
        "New bank account added successfully"
      )
    )
    expect(mockPush).toHaveBeenCalledWith("/bank-accounts")
  })

  it("shows validation errors from server action", async () => {
    const { container } = renderForm()

    mockCreateBankAccount.mockResolvedValueOnce({
      success: false,
      messageKey: "ServerMessages.bankAccounts.invalidFormData",
      message: "Invalid form data",
      error: {
        accountName: "Validation.bankAccounts.accountNameRequired",
      },
      fields: { accountName: "", bankName: "", accountNumber: "", accountEmail: "", bankAccountType: "", accountCurrency: "", openingBalance: "" },
    } as Awaited<ReturnType<typeof createBankAccount>>)

    const form = container.querySelector("form") as HTMLFormElement
    fireEvent.submit(form)

    await waitFor(() => expect(mockCreateBankAccount).toHaveBeenCalled())
    expect(
      await within(document.body).findByText("An account name is required")
    ).toBeInTheDocument()
  })

  it("renders the form in Spanish", () => {
    renderForm(undefined, es as typeof en, "es")

    expect(screen.getByText("Nueva cuenta bancaria")).toBeInTheDocument()
    expect(screen.getByText("Nombre del banco")).toBeInTheDocument()
    expect(screen.getByText("Moneda")).toBeInTheDocument()
    expect(
      within(document.body).getByRole("button", { name: "Enviar" })
    ).toBeInTheDocument()
  })
})
