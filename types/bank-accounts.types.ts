export type BankAccountsMessageKey =
  | "ServerMessages.bankAccounts.created"
  | "ServerMessages.bankAccounts.updated"
  | "ServerMessages.bankAccounts.deleted"
  | "ServerMessages.bankAccounts.notFound"
  | "ServerMessages.bankAccounts.missingId"
  | "ServerMessages.bankAccounts.invalidFormData"
  | "ServerMessages.bankAccounts.validationError"
  | "ServerMessages.errors.unauthorized"
  | "ServerMessages.errors.unexpected"

export type BankAccountsValidationKey =
  | "Validation.bankAccounts.bankNameRequired"
  | "Validation.bankAccounts.bankNameTooLong"
  | "Validation.bankAccounts.accountNameRequired"
  | "Validation.bankAccounts.accountNameTooLong"
  | "Validation.bankAccounts.accountNumberRequired"
  | "Validation.bankAccounts.accountNumberNumeric"
  | "Validation.bankAccounts.accountNumberTooLong"
  | "Validation.bankAccounts.accountTypeInvalid"
  | "Validation.bankAccounts.accountEmailInvalid"
  | "Validation.bankAccounts.accountCurrencyInvalid"
  | "Validation.bankAccounts.openingBalanceRequired"
  | "Validation.bankAccounts.openingBalanceFormat"
  | "Validation.bankAccounts.accountNumberDuplicate"
  | "Validation.bankAccounts.accountNameDuplicate"

/** Búsqueda libre sobre nombre, banco, número y correo de la cuenta. */
export interface BankAccountFilters {
  q?: string
}

export interface BankAccounts {
  updatedAt: Date | null
  createdAt: Date
  deletedAt: Date | null
  id: number
  accountNumber: string
  bankName: string
  bankAccountType: string | null
  userId: number
  accountCurrency: string | null
  accountEmail: string | null
  openingBalance: string
  accountName: string | null
}

export interface CreateBankAccount {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: BankAccountsMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: ErrorsCreateBankAccount
  fields: {
    bankName: string
    accountNumber: string
    accountCurrency: string
    accountEmail: string
    bankAccountType: string
    openingBalance: string
    accountName: string
  }
}
export interface UpdateBankAccount {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: BankAccountsMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: ErrorsCreateBankAccount
  fields: {
    bankName: string
    accountNumber: string
    accountCurrency: string
    accountEmail: string
    bankAccountType: string
    openingBalance: string
    accountName: string
  }
}
export type ErrorsCreateBankAccount = {
  bankName?: BankAccountsValidationKey
  accountNumber?: BankAccountsValidationKey
  bankAccountType?: BankAccountsValidationKey
  accountEmail?: BankAccountsValidationKey
  accountCurrency?: BankAccountsValidationKey
  openingBalance?: BankAccountsValidationKey
  accountName?: BankAccountsValidationKey
}

export type BankAccountActionState =
  | {
      success: boolean
      message: string
      messageKey?: BankAccountsMessageKey
      error?: ErrorsCreateBankAccount
    }
  | null
  | undefined

export interface BankAccountDeleteResult {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: BankAccountsMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
}
