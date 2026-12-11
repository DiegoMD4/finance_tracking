import { describe, expect, it } from "vitest"
import {
  PAGE_SIZE_OPTIONS,
  containsPattern,
  firstParam,
  parseDecimalRange,
  parseEnum,
  parseId,
  parseISODate,
  parseISODateRange,
  parsePage,
  parsePageSize,
  parseText,
} from "@/lib/filters/params"
import {
  DEFAULT_TRANSACTION_SORT,
  hasActiveTransactionFilters,
  parseTransactionQuery,
  transactionFiltersToParams,
} from "@/lib/filters/transactions"
import {
  hasActiveBankAccountFilters,
  parseBankAccountQuery,
} from "@/lib/filters/bank-accounts"
import { parseCategoryFilters } from "@/lib/filters/categories"

describe("filters/params", () => {
  it("firstParam devuelve el primer valor no vacío", () => {
    expect(firstParam(undefined)).toBeUndefined()
    expect(firstParam("")).toBeUndefined()
    expect(firstParam("   ")).toBeUndefined()
    expect(firstParam(["  ", "second"])).toBe("second")
    expect(firstParam("  hello  ")).toBe("hello")
  })

  it("parseText recorta y limita la longitud", () => {
    expect(parseText("  groceries  ")).toBe("groceries")
    expect(parseText("")).toBeUndefined()
    expect(parseText("x".repeat(150), 100)).toHaveLength(100)
  })

  it("containsPattern escapa los comodines de LIKE", () => {
    expect(containsPattern("cafe")).toBe("%cafe%")
    expect(containsPattern("100%")).toBe("%100\\%%")
    expect(containsPattern("a_b")).toBe("%a\\_b%")
    expect(containsPattern("c:\\temp")).toBe("%c:\\\\temp%")
  })

  it("parsePage acepta solo enteros >= 1", () => {
    expect(parsePage("3")).toBe(3)
    expect(parsePage("0")).toBe(1)
    expect(parsePage("-2")).toBe(1)
    expect(parsePage("2.5")).toBe(1)
    expect(parsePage("abc")).toBe(1)
    expect(parsePage(undefined)).toBe(1)
  })

  it("parsePageSize acepta solo los tamaños ofrecidos", () => {
    expect(PAGE_SIZE_OPTIONS).toEqual([5, 10, 20, 30])
    expect(parsePageSize("20")).toBe(20)
    expect(parsePageSize("7")).toBe(5)
    expect(parsePageSize("abc")).toBe(5)
    expect(parsePageSize("10", 10)).toBe(10)
  })

  it("parseEnum descarta valores fuera del conjunto", () => {
    const allowed = ["a", "b"] as const
    expect(parseEnum("a", allowed)).toBe("a")
    expect(parseEnum("c", allowed)).toBeUndefined()
    expect(parseEnum(undefined, allowed)).toBeUndefined()
  })

  it("parseId acepta solo enteros positivos", () => {
    expect(parseId("42")).toBe(42)
    expect(parseId("0")).toBeUndefined()
    expect(parseId("-1")).toBeUndefined()
    expect(parseId("4.2")).toBeUndefined()
    expect(parseId("x")).toBeUndefined()
  })

  it("parseISODate rechaza fechas inexistentes o con otro formato", () => {
    expect(parseISODate("2026-03-12")).toBe("2026-03-12")
    expect(parseISODate("2026-02-31")).toBeUndefined()
    expect(parseISODate("12/03/2026")).toBeUndefined()
    expect(parseISODate("2026-3-1")).toBeUndefined()
  })

  it("parseISODateRange normaliza extremos invertidos", () => {
    expect(parseISODateRange("2026-05-01", "2026-04-01")).toEqual({
      from: "2026-04-01",
      to: "2026-05-01",
    })
    expect(parseISODateRange("2026-04-01", undefined)).toEqual({
      from: "2026-04-01",
      to: undefined,
    })
  })

  it("parseDecimalRange redondea a 2 decimales y descarta negativos", () => {
    expect(parseDecimalRange("10.126", "20")).toEqual({ min: 10.13, max: 20 })
    expect(parseDecimalRange("20", "10")).toEqual({ min: 10, max: 20 })
    expect(parseDecimalRange("-5", "abc")).toEqual({
      min: undefined,
      max: undefined,
    })
  })
})

describe("filters/transactions", () => {
  it("sin params aplica el orden por defecto y la primera página", () => {
    const { filters, page, pageSize } = parseTransactionQuery({})

    expect(page).toBe(1)
    expect(pageSize).toBe(5)
    expect(filters).toEqual({ sort: DEFAULT_TRANSACTION_SORT })
    expect(hasActiveTransactionFilters(filters)).toBe(false)
  })

  it("lee todos los filtros válidos", () => {
    const { filters } = parseTransactionQuery({
      q: "  renta ",
      type: "expense",
      account: "3",
      category: "7",
      from: "2026-01-01",
      to: "2026-01-31",
      min: "100.5",
      max: "900",
      currency: "USD",
      sort: "amount_asc",
    })

    expect(filters).toEqual({
      q: "renta",
      type: "expense",
      accountId: 3,
      categoryId: 7,
      from: "2026-01-01",
      to: "2026-01-31",
      minAmount: 100.5,
      maxAmount: 900,
      currency: "USD",
      sort: "amount_asc",
    })
    expect(hasActiveTransactionFilters(filters)).toBe(true)
  })

  it("descarta en silencio valores inválidos", () => {
    const { filters } = parseTransactionQuery({
      type: "transfer",
      account: "abc",
      category: "0",
      from: "31/12/2026",
      min: "-1",
      currency: "GBP",
      sort: "recent",
    })

    expect(filters).toEqual({ sort: DEFAULT_TRANSACTION_SORT })
  })

  it("serializa solo los filtros activos", () => {
    expect(
      transactionFiltersToParams({
        q: "cafe",
        minAmount: 0,
        sort: "date_asc",
      })
    ).toEqual({ q: "cafe", min: "0", sort: "date_asc" })

    expect(
      transactionFiltersToParams({ sort: DEFAULT_TRANSACTION_SORT })
    ).toEqual({})
  })
})

describe("filters/bank-accounts y categories", () => {
  it("normaliza búsqueda y paginación de cuentas", () => {
    const { filters, page, pageSize } = parseBankAccountQuery({
      q: "  bac  ",
      page: "2",
      pageSize: "30",
    })

    expect(filters).toEqual({ q: "bac" })
    expect(page).toBe(2)
    expect(pageSize).toBe(30)
    expect(hasActiveBankAccountFilters({ q: "bac" })).toBe(true)
    expect(hasActiveBankAccountFilters({})).toBe(false)
  })

  it("normaliza la búsqueda de categorías", () => {
    expect(parseCategoryFilters({ q: " food " })).toEqual({ q: "food" })
    expect(parseCategoryFilters({})).toEqual({ q: undefined })
  })
})
