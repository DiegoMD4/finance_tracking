import { render, cleanup, fireEvent, waitFor, within } from "@testing-library/react"
import { describe, it, expect, vi, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import { createUser } from "@/server/users/actions"
import { SignupForm } from "./signup-form"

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

const mockCreateUser = vi.mocked(createUser)

function renderForm(
  props?: React.ComponentProps<typeof SignupForm>,
  messages: typeof en = en,
  locale: "en" | "es" = "en"
) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <SignupForm {...props} />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("SignupForm (UI-07)", () => {
  it("renders name, email, password and confirm password fields", () => {
    renderForm()

    expect(document.getElementById("name")).toBeInTheDocument()
    expect(document.getElementById("email")).toBeInTheDocument()
    expect(document.getElementById("password")).toBeInTheDocument()
    expect(document.getElementById("confirmPassword")).toBeInTheDocument()
    expect(within(document.body).getByRole("button", { name: /create account/i })).toBeInTheDocument()
  })

  it("submits successfully and redirects to home", async () => {
    const { container } = renderForm()

    fireEvent.change(document.getElementById("name") as Element, { target: { value: "John Doe" } })
    fireEvent.change(document.getElementById("email") as Element, { target: { value: "john@example.com" } })
    fireEvent.change(document.getElementById("password") as Element, { target: { value: "password123" } })
    fireEvent.change(document.getElementById("confirmPassword") as Element, { target: { value: "password123" } })

    mockCreateUser.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.auth.accountCreated",
      message: "Account created successfully",
      fields: { name: "John Doe", email: "john@example.com" },
    } as Awaited<ReturnType<typeof createUser>>)

    const form = container.querySelector("form") as HTMLFormElement
    fireEvent.submit(form)

    await waitFor(() => expect(mockCreateUser).toHaveBeenCalled())
    await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledWith("Account created successfully"))
    expect(mockPush).toHaveBeenCalledWith("/")
  })

  it("shows error toast and translated field errors on failed signup", async () => {
    const { container } = renderForm()

    fireEvent.change(document.getElementById("name") as Element, { target: { value: "John Doe" } })
    fireEvent.change(document.getElementById("email") as Element, { target: { value: "john@example.com" } })
    fireEvent.change(document.getElementById("password") as Element, { target: { value: "pass" } })
    fireEvent.change(document.getElementById("confirmPassword") as Element, { target: { value: "pass" } })

    mockCreateUser.mockResolvedValueOnce({
      success: false,
      messageKey: "ServerMessages.auth.invalidFormData",
      message: "Invalid form data",
      error: { password: "Validation.auth.passwordMin" },
      fields: { name: "John Doe", email: "john@example.com" },
    } as Awaited<ReturnType<typeof createUser>>)

    const form = container.querySelector("form") as HTMLFormElement
    fireEvent.submit(form)

    await waitFor(() => expect(mockCreateUser).toHaveBeenCalled())
    await waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith("Invalid form data")
    )
    expect(
      within(document.body).getByText("Password must be at least 8 characters")
    ).toBeInTheDocument()
  })

  it("renders the form in Spanish", () => {
    renderForm(undefined, es as typeof en, "es")

    expect(within(document.body).getByText("Crea tu cuenta")).toBeInTheDocument()
    expect(within(document.body).getByText("Nombre completo")).toBeInTheDocument()
    expect(
      within(document.body).getByRole("button", { name: "Crear cuenta" })
    ).toBeInTheDocument()
  })
})
