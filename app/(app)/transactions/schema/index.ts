import { z } from "zod"

import { canonicalAmount, DEDUPE_MAX_OCCURRENCE } from "@/lib/transactions/dedupe"

export const transactionCurrencySchema = z.enum(["HNL", "USD", "EUR"], {
  error: () => ({ message: "Validation.transactions.currencyInvalid" }),
})

export const transactionSchema = z.object({
  accountId: z
    .string()
    .trim()
    .min(1, { error: "Validation.transactions.accountRequired" })
    .regex(/^\d+$/, { error: "Validation.transactions.accountInvalid" })
    .transform((value) => Number(value)),
  amount: z
    .string()
    .trim()
    .min(1, { error: "Validation.transactions.amountRequired" })
    .regex(/^\d+(?:[.,]\d{1,2})?$/, {
      error: "Validation.transactions.amountFormat",
    })
    .transform((value) => value.replace(",", ".")),
  transactionType: z.enum(["income", "expense"], {
    error: () => ({ message: "Validation.transactions.typeInvalid" }),
  }),
  transactionDescription: z
    .string()
    .trim()
    .max(255, { error: "Validation.transactions.descriptionTooLong" })
    .optional()
    .transform((value) => {
      if (!value) {
        return null
      }

      return value
    }),
  transactionDate: z
    .string({
      error: (issue) =>
        issue.input === undefined || issue.input === ""
          ? "Validation.transactions.dateRequired"
          : "Validation.transactions.dateInvalid",
    })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      error: "Validation.transactions.dateInvalid",
    })
    .refine(
      (value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()),
      { error: "Validation.transactions.dateInvalid" },
    )
    .transform((value) => new Date(`${value}T00:00:00`))
    .refine((data) => data <= new Date(), {
      error: "Validation.transactions.dateFuture",
    }),
  transactionCurrency: transactionCurrencySchema.default("HNL"),
})

export const bulkTransactionSchema = z.object({
  accountId: z
    .string()
    .trim()
    .min(1, { error: "Validation.transactions.accountRequired" })
    .regex(/^\d+$/, { error: "Validation.transactions.accountInvalid" })
    .transform((value) => Number(value)),
  amount: z
    .string()
    .trim()
    .min(1, { error: "Validation.transactions.amountRequired" })
    .regex(/^\d+(?:[.,]\d{1,2})?$/, {
      error: "Validation.transactions.amountFormat",
    })
    .transform((value) => value.replace(",", ".")),
  transactionType: z.enum(["income", "expense"], {
    error: () => ({ message: "Validation.transactions.typeInvalid" }),
  }),
  transactionDescription: z
    .string()
    .trim()
    .max(255, { error: "Validation.transactions.descriptionTooLong" })
    .optional()
    .transform((value) => {
      if (!value) {
        return null
      }

      return value
    }),
  transactionDate: z
    .string({
      error: (issue) =>
        issue.input === undefined || issue.input === ""
          ? "Validation.transactions.dateRequired"
          : "Validation.transactions.dateInvalid",
    })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      error: "Validation.transactions.dateInvalid",
    })
    .refine(
      (value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()),
      { error: "Validation.transactions.dateInvalid" },
    )
    .transform((value) => new Date(`${value}T00:00:00`))
    .refine((data) => data <= new Date(), {
      error: "Validation.transactions.dateFuture",
    }),
  bankReference: z.string().trim().nullable().optional().transform((value) => {
    if (!value) {
      return null
    }

    return value
  }),
  categoryId: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z
      .string()
      .trim()
      .regex(/^\d+$/, { error: "Validation.transactions.categoryInvalid" })
      .transform((value) => Number(value))
      .nullable()
  ),
})

const isoDateString = z
  .string({
    error: (issue) =>
      issue.input === undefined || issue.input === ""
        ? "Validation.transactions.snapshotDateRequired"
        : "Validation.transactions.snapshotDateInvalid",
  })
  .regex(/^\d{4}-\d{2}-\d{2}$/, {
    error: "Validation.transactions.snapshotDateInvalid",
  })
  .refine(
    (value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()),
    { error: "Validation.transactions.snapshotDateInvalid" },
  )

/**
 * Snapshot de identidad tal como lo produjo el parser. Es dato de cliente: se
 * canonicaliza acá (fecha ISO real, monto a 2 decimales, moneda del catálogo)
 * antes de calcular el hash. Un snapshot inválido rechaza la fila; no se
 * guarda sin hash en silencio.
 */
export const dedupeOriginalSchema = z.object({
  date: isoDateString,
  amount: z
    .string()
    .trim()
    .min(1, { error: "Validation.transactions.snapshotAmountRequired" })
    .refine((value) => canonicalAmount(value) !== null, {
      error: "Validation.transactions.snapshotAmountInvalid",
    }),
  type: z.enum(["income", "expense"], {
    error: () => ({ message: "Validation.transactions.snapshotTypeInvalid" }),
  }),
  reference: z
    .string()
    .trim()
    .max(255, {
      error: "Validation.transactions.snapshotReferenceTooLong",
    })
    .nullable()
    .optional()
    .transform((value) => value || null),
  description: z
    .string()
    .trim()
    .max(255, {
      error: "Validation.transactions.snapshotDescriptionTooLong",
    })
    .optional()
    .transform((value) => value ?? ""),
  currency: transactionCurrencySchema
    .nullable()
    .optional()
    .transform((value) => value ?? null),
})

export const dedupeSnapshotSchema = z.object({
  original: dedupeOriginalSchema,
  occurrence: z
    .number({
      error: () => ({
        message: "Validation.transactions.snapshotOccurrenceInvalid",
      }),
    })
    .int({ error: "Validation.transactions.snapshotOccurrenceInvalid" })
    .min(1, { error: "Validation.transactions.snapshotOccurrenceInvalid" })
    .max(DEDUPE_MAX_OCCURRENCE, {
      error: "Validation.transactions.snapshotOccurrenceInvalid",
    }),
})
