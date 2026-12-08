import { render, cleanup, fireEvent, waitFor, within, screen } from "@testing-library/react"
import { describe, it, expect, vi, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { createCategory } from "@/server/categories/actions"
import FormCategory from "./FormCategory"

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

const mockCreateCategory = vi.mocked(createCategory)

function renderForm(
  props?: React.ComponentProps<typeof FormCategory>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <FormCategory {...props} />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("FormCategory (UI-02)", () => {
  it("renders all expected fields", () => {
    renderForm()

    expect(document.getElementById("checkout-name")).toBeInTheDocument()
    expect(document.getElementById("checkout-icon")).toBeInTheDocument()
    expect(document.getElementById("checkout-color")).toBeInTheDocument()
    expect(within(document.body).getByRole("button", { name: /submit/i })).toBeInTheDocument()
  })

  it("submits successfully, shows toast and redirects", async () => {
    const { container } = renderForm()

    fireEvent.change(document.getElementById("checkout-name") as Element, { target: { value: "Groceries" } })
    fireEvent.change(document.getElementById("checkout-icon") as Element, { target: { value: "shopping-cart" } })
    fireEvent.change(document.getElementById("checkout-color") as Element, { target: { value: "#64748b" } })

    mockCreateCategory.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.categories.created",
      message: "Category created successfully",
      fields: { name: "Groceries", icon: "shopping-cart", color: "#64748b" },
    } as Awaited<ReturnType<typeof createCategory>>)

    const form = container.querySelector("form") as HTMLFormElement
    fireEvent.submit(form)

    await waitFor(() => expect(mockCreateCategory).toHaveBeenCalled())
    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith(
        "Category created successfully"
      )
    )
    expect(mockPush).toHaveBeenCalledWith("/categories")
  })

  it("shows validation errors from server action", async () => {
    const { container } = renderForm()

    mockCreateCategory.mockResolvedValueOnce({
      success: false,
      messageKey: "ServerMessages.categories.invalidFormData",
      message: "Invalid form data",
      error: { name: "Validation.categories.nameRequired" },
      fields: { name: "", icon: "", color: "" },
    } as Awaited<ReturnType<typeof createCategory>>)

    const form = container.querySelector("form") as HTMLFormElement
    fireEvent.submit(form)

    await waitFor(() => expect(mockCreateCategory).toHaveBeenCalled())
    expect(
      await within(document.body).findByText("Category name is required")
    ).toBeInTheDocument()
  })

  it("renders the form in Spanish", () => {
    renderForm(undefined, es as typeof en, "es")

    expect(screen.getByText("Nueva categoría")).toBeInTheDocument()
    expect(screen.getByText("Nombre")).toBeInTheDocument()
    expect(
      within(document.body).getByRole("button", { name: "Enviar" })
    ).toBeInTheDocument()
  })
})
