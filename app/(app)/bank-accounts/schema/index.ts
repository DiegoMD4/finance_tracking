import { z } from "zod"

export const bankAccountSchema = z.object({
  bankName: z
    .string()
    .min(1, { error: "Validation.bankAccounts.bankNameRequired" })
    .max(100, { error: "Validation.bankAccounts.bankNameTooLong" }),
  accountName: z
    .string()
    .min(1, { error: "Validation.bankAccounts.accountNameRequired" })
    .max(100, { error: "Validation.bankAccounts.accountNameTooLong" }),
  accountNumber: z
    .string()
    .min(1, { error: "Validation.bankAccounts.accountNumberRequired" })
    .regex(/^\d+$/, {
      error: "Validation.bankAccounts.accountNumberNumeric",
    })
    .max(19, {
      error: "Validation.bankAccounts.accountNumberTooLong",
    }),
  bankAccountType: z.enum(["savings", "checking", "payroll"], {
    error: () => {
      return { message: "Validation.bankAccounts.accountTypeInvalid" }
    },
  }),
  accountEmail: z.email({
    error: "Validation.bankAccounts.accountEmailInvalid",
  }),
  accountCurrency: z.enum(["HNL", "USD", "EUR"], {
    error: () => {
      return { message: "Validation.bankAccounts.accountCurrencyInvalid" }
    },
  }),
  openingBalance: z
    .string()
    .min(1, { message: "Validation.bankAccounts.openingBalanceRequired" })
    .regex(/^[0-9.,]+$/, {
      message: "Validation.bankAccounts.openingBalanceFormat",
    })
    .transform((val) => {
      let cleanVal = val.replace(/\s/g, "")
      cleanVal = cleanVal.replace(/,/g, "")

      const num = parseFloat(cleanVal)

      return isNaN(num) ? 0 : num
    }),
})
