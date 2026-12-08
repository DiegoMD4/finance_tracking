import type {
  DuplicatePreviewEntry,
  ImportBatchSummary,
  ImportNotice,
} from "@/types/transactions.types"

/**
 * Avisos del panel "Review these notices" de la importación masiva.
 *
 * Es una función pura (y de cliente) a propósito: los avisos de duplicados
 * dependen de la cuenta y de la moneda, así que se recalculan cada vez que el
 * preview se refresca. Si se guardaran como strings en un estado mutable, un
 * refresco pisaría o duplicaría textos viejos.
 */

export interface ImportNoticeInput {
  /** Warnings/errores del parser, calculados una sola vez al leer el archivo. */
  parserWarnings: string[]
  duplicateMeta: Record<string, DuplicatePreviewEntry>
  omitDuplicates: boolean
  /** Lote previo con la misma huella en la misma cuenta, si existe. */
  batch: ImportBatchSummary | null
}

const formatBatchDate = (date: Date): string => {
  const day = String(date.getUTCDate()).padStart(2, "0")
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")

  return `${day}/${month}/${date.getUTCFullYear()}`
}

export const buildImportNotices = ({
  parserWarnings,
  duplicateMeta,
  omitDuplicates,
  batch,
}: ImportNoticeInput): ImportNotice[] => {
  const notices: ImportNotice[] = []

  if (batch) {
    const date = formatBatchDate(batch.createdAt)

    if (batch.undoneAt) {
      notices.push({
        kind: "key",
        key: "Transactions.imports.notices.batchUndone",
        params: { date },
      })
    } else {
      notices.push({
        kind: "key",
        key: "Transactions.imports.notices.batchAlreadyImported",
        params: { date, count: batch.savedCount },
      })
    }
  }

  let exactCount = 0
  let possibleCount = 0

  for (const entry of Object.values(duplicateMeta)) {
    if (entry.exact) exactCount += 1
    else if (entry.possible) possibleCount += 1
  }

  if (exactCount > 0) {
    notices.push({
      kind: "key",
      key: omitDuplicates
        ? "Transactions.imports.notices.exactSkipped"
        : "Transactions.imports.notices.exactKept",
      params: { count: exactCount },
    })
  }

  if (possibleCount > 0) {
    notices.push({
      kind: "key",
      key: "Transactions.imports.notices.possible",
      params: { count: possibleCount },
    })
  }

  for (const warning of parserWarnings) {
    notices.push({ kind: "text", text: warning })
  }

  return notices
}
