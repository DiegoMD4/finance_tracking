import type { Locale } from "@/i18n/config"

export type AuthMessageKey =
  | "ServerMessages.auth.accountCreated"
  | "ServerMessages.auth.loggedIn"
  | "ServerMessages.auth.invalidCredentials"
  | "ServerMessages.auth.invalidFormData"
  | "ServerMessages.auth.validationError"
  | "ServerMessages.errors.unexpected"

export type AuthValidationKey =
  | "Validation.auth.nameRequired"
  | "Validation.auth.nameTooLong"
  | "Validation.auth.emailInvalid"
  | "Validation.auth.emailAlreadyRegistered"
  | "Validation.auth.passwordMin"
  | "Validation.auth.passwordTooLong"
  | "Validation.auth.passwordRequired"
  | "Validation.auth.confirmPasswordRequired"
  | "Validation.auth.passwordsDoNotMatch"

export interface CreateUser {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: AuthMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: {
    name?: AuthValidationKey
    email?: AuthValidationKey
    password?: AuthValidationKey
    confirmPassword?: AuthValidationKey
  }
  fields: {
    name: string
    email: string
    password: string
    confirmPassword: string
  }
}

export interface LoginUser {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: AuthMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: {
    email?: AuthValidationKey
    password?: AuthValidationKey
  }
  fields: {
    email: string
    password: string
  }
}

export interface UpdateDefaultCurrency {
  success: boolean
  message: string
  error?: { currency?: string }
  fields: {
    currency: string
  }
}

export type UpdateDefaultLanguageMessageKey =
  | "ServerMessages.settings.languageUpdated"
  | "ServerMessages.errors.unauthorized"
  | "ServerMessages.errors.invalidLanguage"
  | "ServerMessages.errors.unexpected"

export interface UpdateDefaultLanguage {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: UpdateDefaultLanguageMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: { language?: "Validation.language.invalid" }
  fields: {
    language: string
  }
}

export type UpdateSettingsMessageKey =
  | "ServerMessages.settings.updated"
  | "ServerMessages.errors.unauthorized"
  | "ServerMessages.errors.invalidCurrency"
  | "ServerMessages.errors.invalidLanguage"
  | "ServerMessages.errors.unexpected"

export interface UpdateSettings {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: UpdateSettingsMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: {
    currency?: "Validation.currency.invalid"
    language?: "Validation.language.invalid"
  }
  fields: {
    currency: string
    language: string
  }
}

export interface ServerUser {
  id: number
  name: string
  email: string
  defaultCurrency: string
  defaultLanguage: Locale
}

export type UserActionState =
  | CreateUser
  | LoginUser
  | UpdateDefaultCurrency
  | UpdateDefaultLanguage
  | UpdateSettings
  | null
  | undefined
