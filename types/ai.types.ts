import {
  TransactionType,
  TransactionsMessageKey,
} from "./transactions.types"

export type SuggestionConfidence = "high" | "medium" | "low"

export interface CategorySuggestionInput {
  tempId: string
  transactionDescription: string
  transactionType: TransactionType
  amount: string
}

export interface CategorySuggestion {
  tempId: string

  categoryId: string | null
  confidence: SuggestionConfidence
  reason: string | null
}

export type SuggestCategoriesResult =
  | {
      success: true
      messageKey: TransactionsMessageKey
      messageParams?: Record<string, number>
      /** Texto de respaldo cuando no hay `messageKey`. */
      message: string
      suggestions: CategorySuggestion[]
    }
  | {
      success: false
      /** Clave de traducción cuando el fallo es de negocio. */
      messageKey?: TransactionsMessageKey
      /** Parámetros de la clave. */
      messageParams?: Record<string, number>
      /** Texto de respaldo (errores técnicos o inesperados). */
      message: string
      suggestions: []
    }
