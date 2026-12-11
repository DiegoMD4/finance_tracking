export type CategoriesMessageKey =
  | "ServerMessages.categories.created"
  | "ServerMessages.categories.updated"
  | "ServerMessages.categories.deleted"
  | "ServerMessages.categories.notFound"
  | "ServerMessages.categories.missingId"
  | "ServerMessages.categories.invalidFormData"
  | "ServerMessages.categories.validationError"
  | "ServerMessages.categories.defaultCategoryMissing"
  | "ServerMessages.categories.defaultCategoryUndeletable"
  | "ServerMessages.categories.forbidden"
  | "ServerMessages.errors.unauthorized"
  | "ServerMessages.errors.unexpected"

export type CategoriesValidationKey =
  | "Validation.categories.nameRequired"
  | "Validation.categories.nameTooLong"
  | "Validation.categories.iconInvalid"
  | "Validation.categories.colorInvalid"

/** Búsqueda libre por nombre de categoría. */
export interface CategoryFilters {
  q?: string
}

export interface Category {
  categoryId: number
  userId: number | null
  name: string
  icon: string | null
  color: string | null
}

export interface CategoryFormFields {
  name: string
  icon: string
  color: string
}

export interface CategoryFormErrors {
  name?: CategoriesValidationKey
  icon?: CategoriesValidationKey
  color?: CategoriesValidationKey
}

export interface CategoryActionResult {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: CategoriesMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
  error?: CategoryFormErrors
  fields: CategoryFormFields
}

export type CreateCategory = CategoryActionResult

export type UpdateCategory = CategoryActionResult

export type CategoriesActionState = CategoryActionResult | null | undefined

export interface CategoryDeleteResult {
  success: boolean
  /** Clave de traducción que el cliente resuelve con `t()`. */
  messageKey?: CategoriesMessageKey
  /** Texto de respaldo (solo para errores inesperados). */
  message: string
}
