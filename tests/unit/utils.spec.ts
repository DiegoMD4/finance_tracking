import { describe, expect, it } from "vitest"
import {
  CURRENCY_OPTIONS,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatPercent,
  toIntlLocale,
} from "@/lib/utils"

describe("formatCurrency", () => {
  it("L-08: formats a number with HNL symbol", () => {
    expect(formatCurrency(1234.5, "HNL")).toBe("L. 1,234.50")
  })

  it("L-09: formats numeric string with USD symbol", () => {
    expect(formatCurrency("100", "USD")).toBe("$ 100.00")
  })

  it("L-10: returns 0.00 for non-numeric value", () => {
    expect(formatCurrency("abc")).toBe("0.00")
  })

  it("L-08b: formats with EUR symbol", () => {
    expect(formatCurrency(1234.5, "EUR")).toBe("€ 1,234.50")
  })

  it("L-08c: uses Spanish separators when the locale is es", () => {
    // El español no agrupa números de 4 dígitos (convención CLDR).
    expect(formatCurrency(1234.5, "HNL", "es")).toBe("L. 1234,50")
    expect(formatCurrency(12345.5, "HNL", "es")).toBe("L. 12.345,50")
  })
})

describe("formatCompactCurrency", () => {
  it("L-11: uses compact notation", () => {
    expect(formatCompactCurrency(15000, "HNL")).toBe("L. 15K")
  })

  it("L-11b: uses the Spanish compact suffix when the locale is es", () => {
    expect(formatCompactCurrency(15000, "HNL", "es")).toBe("L. 15\u00A0mil")
  })
})

describe("formatPercent", () => {
  it("L-13: adds an explicit sign for positive values", () => {
    expect(formatPercent(12.5)).toBe("+12.5%")
  })

  it("L-14: keeps the negative sign", () => {
    expect(formatPercent(-3.25)).toBe("-3.3%")
  })

  it("L-15: localizes the decimal separator", () => {
    expect(formatPercent(12.5, "es")).toBe("+12,5\u00A0%")
  })

  it("L-16: omits the plus sign when signed is false", () => {
    expect(formatPercent(12.5, "en", { signed: false })).toBe("12.5%")
  })
})

describe("formatDate", () => {
  it("L-17: formats a date-only string in UTC", () => {
    expect(formatDate("2025-10-01", "en")).toBe("Oct 1, 2025")
  })

  it("L-18: formats a date-only string with the Spanish locale", () => {
    expect(formatDate("2025-10-01", "es")).toBe("1 oct 2025")
  })

  it("L-19: formats Date instances", () => {
    expect(formatDate(new Date(2025, 0, 15), "en")).toBe("Jan 15, 2025")
  })

  it("L-20: returns the raw value when the date is invalid", () => {
    expect(formatDate("not-a-date", "en")).toBe("not-a-date")
  })

  it("L-20b: returns an empty string for missing dates", () => {
    expect(formatDate(null)).toBe("")
    expect(formatDate(undefined)).toBe("")
  })
})

describe("toIntlLocale", () => {
  it("L-21: maps app locales to BCP 47 codes", () => {
    expect(toIntlLocale("en")).toBe("en-US")
    expect(toIntlLocale("es")).toBe("es")
  })
})

describe("CURRENCY_OPTIONS", () => {
  it("L-12: contains HNL, USD and EUR", () => {
    expect(CURRENCY_OPTIONS.map((option) => option.value)).toEqual([
      "HNL",
      "USD",
      "EUR",
    ])
  })
})
