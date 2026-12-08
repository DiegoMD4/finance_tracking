import { describe, expect, it } from "vitest"

import { isValidFileFingerprint } from "@/lib/transactions/file-fingerprint"
import { buildImportNotices } from "@/lib/transactions/import-notices"
import type {
  DuplicatePreviewEntry,
  ImportBatchSummary,
} from "@/types/transactions.types"

const buildBatch = (
  overrides: Partial<ImportBatchSummary> = {}
): ImportBatchSummary => ({
  id: 1,
  accountId: 66,
  accountName: "Cuenta ahorros",
  fileName: "statement.xlsx",
  fileHash: "a".repeat(64),
  fileSize: 2048,
  sourceFormat: "excel",
  rowCount: 2,
  savedCount: 2,
  skippedCount: 0,
  failedCount: 0,
  createdAt: new Date("2026-10-14T12:00:00.000Z"),
  undoneAt: null,
  ...overrides,
})

const entry = (overrides: Partial<DuplicatePreviewEntry>): DuplicatePreviewEntry => ({
  exact: false,
  possible: false,
  ...overrides,
})

describe("isValidFileFingerprint", () => {
  it("acepta un SHA-256 en hex minúsculas", () => {
    expect(isValidFileFingerprint("a".repeat(64))).toBe(true)
    expect(isValidFileFingerprint("0123456789abcdef".repeat(4))).toBe(true)
  })

  it("rechaza formatos inválidos", () => {
    expect(isValidFileFingerprint("A".repeat(64))).toBe(false)
    expect(isValidFileFingerprint("a".repeat(63))).toBe(false)
    expect(isValidFileFingerprint("a".repeat(65))).toBe(false)
    expect(isValidFileFingerprint("g".repeat(64))).toBe(false)
    expect(isValidFileFingerprint("")).toBe(false)
    expect(isValidFileFingerprint(null)).toBe(false)
    expect(isValidFileFingerprint(42)).toBe(false)
  })
})

describe("buildImportNotices", () => {
  it("pone el aviso del lote primero y respeta el orden del resto", () => {
    const notices = buildImportNotices({
      parserWarnings: ["Parser warning"],
      duplicateMeta: {
        a: entry({ exact: true }),
        b: entry({ possible: true }),
      },
      omitDuplicates: true,
      batch: buildBatch(),
    })

    expect(notices).toEqual([
      {
        kind: "key",
        key: "Transactions.imports.notices.batchAlreadyImported",
        params: { date: "14/10/2026", count: 2 },
      },
      {
        kind: "key",
        key: "Transactions.imports.notices.exactSkipped",
        params: { count: 1 },
      },
      {
        kind: "key",
        key: "Transactions.imports.notices.possible",
        params: { count: 1 },
      },
      { kind: "text", text: "Parser warning" },
    ])
  })

  it("cambia el texto cuando el checkbox está desmarcado", () => {
    const notices = buildImportNotices({
      parserWarnings: [],
      duplicateMeta: { a: entry({ exact: true }), b: entry({ exact: true }) },
      omitDuplicates: false,
      batch: null,
    })

    expect(notices).toEqual([
      {
        kind: "key",
        key: "Transactions.imports.notices.exactKept",
        params: { count: 2 },
      },
    ])
  })

  it("marca el lote deshecho para que el usuario sepa que puede reimportar", () => {
    const notices = buildImportNotices({
      parserWarnings: [],
      duplicateMeta: {},
      omitDuplicates: true,
      batch: buildBatch({ undoneAt: new Date("2026-10-15T09:00:00.000Z") }),
    })

    expect(notices).toEqual([
      {
        kind: "key",
        key: "Transactions.imports.notices.batchUndone",
        params: { date: "14/10/2026" },
      },
    ])
  })

  it("devuelve solo los warnings del parser cuando no hay duplicados ni lote", () => {
    const notices = buildImportNotices({
      parserWarnings: ["Only warning"],
      duplicateMeta: {},
      omitDuplicates: true,
      batch: null,
    })

    expect(notices).toEqual([{ kind: "text", text: "Only warning" }])
  })
})
