import type { DedupeSnapshot } from "@/lib/parsers/types"

export type TransactionType = "income" | "expense"

export type TransactionSort =
  | "date_desc"
  | "date_asc"
  | "amount_desc"
  | "amount_asc"

/**
 * Filtros del listado. Todos opcionales: el listado sin filtros es el caso
 * por defecto. Los rangos de fecha son `YYYY-MM-DD` inclusivos y el rango de
 * monto se aplica sobre `amountInDefaultCurrency`.
 */
export interface TransactionFilters {
  q?: string
  type?: TransactionType
  accountId?: number
  categoryId?: number
  from?: string
  to?: string
  minAmount?: number
  maxAmount?: number
  /** Moneda original de la transacción (`HNL` | `USD` | `EUR`). */
  currency?: string
  sort: TransactionSort
}

export type TransactionsMessageKey =
  | "ServerMessages.transactions.created"
  | "ServerMessages.transactions.updated"
  | "ServerMessages.transactions.deleted"
  | "ServerMessages.transactions.notFound"
  | "ServerMessages.transactions.missingId"
  | "ServerMessages.transactions.invalidFormData"
  | "ServerMessages.transactions.accountNotFound"
  | "ServerMessages.transactions.defaultCategoryMissing"
  | "ServerMessages.transactions.categoryInvalid"
  | "ServerMessages.transactions.categoryNotFound"
  | "ServerMessages.transactions.invalidAccount"
  | "ServerMessages.transactions.invalidPayload"
  | "ServerMessages.transactions.emptyPayload"
  | "ServerMessages.transactions.noCategories"
  | "ServerMessages.transactions.invalidCurrency"
  | "ServerMessages.transactions.duplicateCheckFailed"
  | "ServerMessages.transactions.invalidRow"
  | "ServerMessages.transactions.categoryRequired"
  | "ServerMessages.transactions.invalidCategory"
  | "ServerMessages.transactions.invalidSnapshot"
  | "ServerMessages.transactions.invalidImport"
  | "ServerMessages.transactions.importNotFound"
  | "ServerMessages.transactions.importAlreadyUndone"
  | "ServerMessages.transactions.importUndoFailed"
  | "ServerMessages.transactions.importUndone"
  | "ServerMessages.transactions.aiNoSuggestions"
  | "ServerMessages.transactions.aiSuggested"
  | "ServerMessages.transactions.bulk.savedAll"
  | "ServerMessages.transactions.bulk.duplicatesOnly"
  | "ServerMessages.transactions.bulk.savedAndSkipped"
  | "ServerMessages.transactions.bulk.savedAndFailed"
  | "ServerMessages.transactions.bulk.savedSkippedAndFailed"
  | "ServerMessages.errors.unauthorized"
  | "ServerMessages.errors.unexpected"

/** Mensajes de acciones masivas e importaciones (subset reutilizable). */
export type TransactionsBulkMessageKey = Extract<
  TransactionsMessageKey,
  | "ServerMessages.transactions.invalidAccount"
  | "ServerMessages.transactions.invalidPayload"
  | "ServerMessages.transactions.emptyPayload"
  | "ServerMessages.transactions.noCategories"
  | "ServerMessages.transactions.invalidCurrency"
  | "ServerMessages.transactions.accountNotFound"
  | "ServerMessages.transactions.duplicateCheckFailed"
  | "ServerMessages.transactions.invalidImport"
  | "ServerMessages.transactions.importNotFound"
  | "ServerMessages.transactions.importAlreadyUndone"
  | "ServerMessages.transactions.importUndoFailed"
  | "ServerMessages.transactions.importUndone"
  | "ServerMessages.transactions.bulk.savedAll"
  | "ServerMessages.transactions.bulk.duplicatesOnly"
  | "ServerMessages.transactions.bulk.savedAndSkipped"
  | "ServerMessages.transactions.bulk.savedAndFailed"
  | "ServerMessages.transactions.bulk.savedSkippedAndFailed"
  | "ServerMessages.errors.unauthorized"
  | "ServerMessages.errors.unexpected"
>

export type TransactionsValidationKey =
  | "Validation.transactions.accountRequired"
  | "Validation.transactions.accountInvalid"
  | "Validation.transactions.amountRequired"
  | "Validation.transactions.amountFormat"
  | "Validation.transactions.typeInvalid"
  | "Validation.transactions.descriptionTooLong"
  | "Validation.transactions.dateRequired"
  | "Validation.transactions.dateInvalid"
  | "Validation.transactions.dateFuture"
  | "Validation.transactions.currencyInvalid"
  | "Validation.transactions.categoryInvalid"
  | "Validation.transactions.snapshotDateRequired"
  | "Validation.transactions.snapshotDateInvalid"
  | "Validation.transactions.snapshotAmountRequired"
  | "Validation.transactions.snapshotAmountInvalid"
  | "Validation.transactions.snapshotTypeInvalid"
  | "Validation.transactions.snapshotReferenceTooLong"
  | "Validation.transactions.snapshotDescriptionTooLong"
  | "Validation.transactions.snapshotOccurrenceInvalid"

/** Errores de campo: claves de validación o de acción (p. ej. categoría inexistente). */
export type TransactionFieldErrorKey =
  | TransactionsValidationKey
  | TransactionsMessageKey

export interface Transaction {
  id: number
  userId: number
  accountId: number
  amount: string
  transactionType: TransactionType
  transactionDescription: string | null
  categoryId: number | null
  createdAt: Date
  categoryName: string | null
  categoryIcon?: string | null
  categoryColor?: string | null
  transactionDate: string | null

  transactionCurrency: string
  exchangeRate: string
  amountInDefaultCurrency: string
  defaultCurrencyAtTransaction: string
  bankReference?: string | null
}

export interface TransactionListItem extends Transaction {
  accountName: string | null
  bankName: string | null
  categoryName: string | null
  
}

export interface TransactionFormFields {
  accountId: string
  amount: string
  transactionType: string
  transactionDescription: string
  categoryId: string
  transactionDate: string
  transactionCurrency: string
  bankReference?: string | null
}

export interface TransactionFormErrors {
  accountId?: TransactionFieldErrorKey
  amount?: TransactionFieldErrorKey
  transactionType?: TransactionFieldErrorKey
  transactionDescription?: TransactionFieldErrorKey
  categoryId?: TransactionFieldErrorKey
  transactionDate?: TransactionFieldErrorKey
  transactionCurrency?: TransactionFieldErrorKey
  bankReference?: TransactionFieldErrorKey
}

export interface TransactionActionResult {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: TransactionsMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: TransactionFormErrors
  fields: TransactionFormFields
}

export type CreateTransaction = TransactionActionResult

export type UpdateTransaction = TransactionActionResult

export type TransactionsActionState = TransactionActionResult | null | undefined

export interface TransactionDeleteResult {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: TransactionsMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
}

/** Raw row payload sent by the bulk upload form, before validation. */
export interface BulkTransactionRawInput {
  tempId?: string
  row?: number
  amount: string
  transactionType: string
  transactionDescription?: string
  transactionDate: string // YYYY-MM-DD
  bankReference?: string | null
  categoryId?: string | null
  /**
   * Identidad congelada por el parser. Dato de cliente: el servidor lo
   * canonicaliza y valida antes de usarlo, nunca confía en el hash.
   */
  dedupe?: DedupeSnapshot
}

/** Validated bulk row produced by bulkTransactionSchema on the server. */
export interface BulkTransactionInput {
  accountId: number
  amount: string
  transactionType: TransactionType
  transactionDescription: string | null
  transactionDate: Date
  bankReference: string | null
  categoryId: number
  userId: number
}

export type BulkTransactionStatus = "saved" | "duplicate" | "failed"

/** Errores de una fila del lote: validación o error de la acción. */
export type BulkTransactionRowErrorKey =
  | TransactionsValidationKey
  | TransactionsMessageKey

export interface BulkTransactionRowResult {
  success: boolean
  /** `saved` y `duplicate` son filas resueltas; `failed` es un error real. */
  status: BulkTransactionStatus
  tempId: string
  row?: number
  /** Clave de traducción del error (filas fallidas). */
  errorKey?: BulkTransactionRowErrorKey
  /** Detalle técnico de respaldo (p. ej. error de base de datos). */
  error?: string
}

export interface BulkTransactionResult {
  success: boolean
  /** Clave del resumen (guardadas/omitidas/fallidas). */
  messageKey?: TransactionsBulkMessageKey
  /** Parámetros de la clave del resumen. */
  messageParams?: Record<string, number>
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  saved: number
  /** Filas omitidas por ser duplicados exactos (no son errores). */
  skipped: number
  failed: number
  rows: BulkTransactionRowResult[]
  /** tempIds que el cliente debe quitar de la tabla (guardados u omitidos) */
  savedTempIds: string[]
}

export type BulkTransactionActionState = BulkTransactionResult | null | undefined

/** Resumen de un lote de importación (`import_batches`). */
export interface ImportBatchSummary {
  id: number
  accountId: number
  accountName: string | null
  fileName: string | null
  fileHash: string | null
  fileSize: number | null
  sourceFormat: string | null
  /** Filas enviadas por el cliente (guardadas + omitidas + fallidas). */
  rowCount: number
  savedCount: number
  skippedCount: number
  failedCount: number
  createdAt: Date
  /** `null` mientras la importación siga vigente. */
  undoneAt: Date | null
}

export interface ImportBatchActionState {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: TransactionsBulkMessageKey
  /** Parámetros de la clave (p. ej. cuántas filas se borraron). */
  messageParams?: Record<string, number>
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  /** Transacciones borradas por el deshacer. */
  deleted: number
}


/** Resultado del chequeo previo de duplicados por fila. */
export interface DuplicatePreviewEntry {
  /** Mismo hash y ocurrencia: ya está importada. */
  exact: boolean
  /** Misma cuenta, fecha, monto y tipo, pero sin referencia que lo confirme. */
  possible: boolean
}

/** Claves de los avisos del panel de importación. */
export type ImportNoticeKey =
  | "Transactions.imports.notices.batchUndone"
  | "Transactions.imports.notices.batchAlreadyImported"
  | "Transactions.imports.notices.exactSkipped"
  | "Transactions.imports.notices.exactKept"
  | "Transactions.imports.notices.possible"

/**
 * Aviso del panel de importación. `key` se resuelve con `t()`; `text` llega
 * tal cual desde el parser (dato de entrada, no copy de la interfaz).
 */
export type ImportNotice =
  | {
      kind: "key"
      key: ImportNoticeKey
      params: Record<string, string | number>
    }
  | { kind: "text"; text: string }

export interface DuplicatePreviewResult {
  success: boolean
  /** Clave de traducción cuando el fallo es de negocio. */
  messageKey?: TransactionsBulkMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message?: string
  /** Solo incluye filas con algún flag activo. */
  duplicates: Record<string, DuplicatePreviewEntry>
  exactCount: number
  possibleCount: number
}
