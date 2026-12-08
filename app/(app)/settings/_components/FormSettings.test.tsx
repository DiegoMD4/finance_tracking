import { render, cleanup, fireEvent, waitFor, within } from "@testing-library/react"
import { describe, it, expect, vi, afterEach } from "vitest"
import React from "react"
import { NextIntlClientProvider } from "next-intl"
import en from "@/messages/en.json"
import { updateSettings } from "@/server/users/actions"
import { FormSettings } from "./FormSettings"

const { mockRefresh, mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockRefresh: vi.fn(),
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({ refresh: mockRefresh })),
}))

vi.mock("sonner", () => ({
  toast: { success: mockToastSuccess, error: mockToastError },
}))

const mockUpdateSettings = vi.mocked(updateSettings)

function renderForm(
  props: React.ComponentProps<typeof FormSettings> = {
    currentCurrency: "HNL",
    currentLanguage: "en",
  }
) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <FormSettings {...props} />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("FormSettings (UI-04)", () => {
  it("renders currency and language selects and save button", () => {
    renderForm()

    expect(document.getElementById("settings-currency")).toBeInTheDocument()
    expect(document.getElementById("settings-language")).toBeInTheDocument()
    expect(
      within(document.body).getByRole("button", { name: /save/i })
    ).toBeInTheDocument()
  })

  it("submits the current values of both selects when nothing changes", async () => {
    const { container } = renderForm({
      currentCurrency: "EUR",
      currentLanguage: "es",
    })

    mockUpdateSettings.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.settings.updated",
      message: "Settings updated successfully",
      fields: { currency: "EUR", language: "es" },
    } as Awaited<ReturnType<typeof updateSettings>>)

    fireEvent.submit(container.querySelector("form") as HTMLFormElement)

    await waitFor(() => expect(mockUpdateSettings).toHaveBeenCalled())

    const formData = mockUpdateSettings.mock.calls[0][1] as FormData
    expect(formData.get("currency")).toBe("EUR")
    expect(formData.get("language")).toBe("es")
  })

  it("submits both settings successfully, shows toast and refreshes", async () => {
    const { container } = renderForm()

    fireEvent.change(
      document.getElementById("settings-currency") as Element,
      { target: { value: "USD" } }
    )
    fireEvent.change(
      document.getElementById("settings-language") as Element,
      { target: { value: "es" } }
    )

    mockUpdateSettings.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.settings.updated",
      message: "Settings updated successfully",
      fields: { currency: "USD", language: "es" },
    } as Awaited<ReturnType<typeof updateSettings>>)

    fireEvent.submit(container.querySelector("form") as HTMLFormElement)

    await waitFor(() => expect(mockUpdateSettings).toHaveBeenCalled())
    await waitFor(() =>
      expect(mockToastSuccess).toHaveBeenCalledWith(
        "Settings updated successfully"
      )
    )
    expect(mockRefresh).toHaveBeenCalled()
  })

  it("shows translated validation errors for both fields", async () => {
    const { container } = renderForm()

    mockUpdateSettings.mockResolvedValueOnce({
      success: false,
      messageKey: "ServerMessages.errors.invalidCurrency",
      message: "Invalid currency",
      error: {
        currency: "Validation.currency.invalid",
        language: "Validation.language.invalid",
      },
      fields: { currency: "XXX", language: "fr" },
    } as Awaited<ReturnType<typeof updateSettings>>)

    fireEvent.submit(container.querySelector("form") as HTMLFormElement)

    await waitFor(() => expect(mockUpdateSettings).toHaveBeenCalled())
    await waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith("Invalid currency")
    )
    expect(
      within(document.body).getByText("Currency must be HNL, USD, or EUR")
    ).toBeInTheDocument()
    expect(
      within(document.body).getByText("Language must be English or Spanish")
    ).toBeInTheDocument()
  })

  it("does not repeat the toast when the provider receives new messages", async () => {
    const { container, rerender } = renderForm()

    mockUpdateSettings.mockResolvedValueOnce({
      success: true,
      messageKey: "ServerMessages.settings.updated",
      message: "Settings updated successfully",
      fields: { currency: "USD", language: "es" },
    } as Awaited<ReturnType<typeof updateSettings>>)

    fireEvent.submit(container.querySelector("form") as HTMLFormElement)

    await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledTimes(1))
    expect(mockRefresh).toHaveBeenCalledTimes(1)

    // Simula el refresh del layout: el provider recibe un objeto `messages`
    // nuevo y el traductor cambia de identidad.
    rerender(
      <NextIntlClientProvider locale="en" messages={{ ...en }}>
        <FormSettings currentCurrency="USD" currentLanguage="es" />
      </NextIntlClientProvider>
    )

    await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledTimes(1))
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })
})
