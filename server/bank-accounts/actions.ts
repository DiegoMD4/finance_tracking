"use server"

import { bankAccountSchema } from "@/app/(app)/bank-accounts/schema"
import { db } from "@/db"
import { bankAccounts } from "@/db/schema/schema"
import {
  BankAccountActionState,
  BankAccountDeleteResult,
  BankAccountsValidationKey,
  CreateBankAccount,
  UpdateBankAccount,
} from "@/types/bank-accounts.types"
import { eq, or, and, ne, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import z from "zod"
import { getSessionUserId } from "@/lib/jwt"

export const createBankAccount = async (
  prevState: BankAccountActionState,
  formData: FormData
): Promise<CreateBankAccount | undefined> => {
  const rawFields = {
    bankName: formData.get("bankName")?.toString() || "",
    accountNumber: formData.get("accountNumber")?.toString() || "",
    bankAccountType: formData.get("bankAccountType")?.toString() || "",
    accountCurrency: formData.get("currency")?.toString() || "",
    accountEmail: formData.get("email")?.toString() || "",
    openingBalance: formData.get("openingBalance")?.toString() || "",
    accountName: formData.get("accountName")?.toString() || "",
  }

  const userId = await getSessionUserId()
  if (!userId) {
    return {
      success: false,
      messageKey: "ServerMessages.errors.unauthorized",
      message: "Unauthorized: a valid session is required",
      fields: rawFields,
    }
  }

  const validatedFields = bankAccountSchema.safeParse(rawFields)

  if (!validatedFields.success) {
    const fieldErrors = z.treeifyError(validatedFields.error)
    return {
      success: false,
      messageKey: "ServerMessages.bankAccounts.invalidFormData",
      message: "Invalid form data",
      error: {
        accountNumber: fieldErrors.properties?.accountNumber
          ?.errors[0] as BankAccountsValidationKey | undefined,
        bankName: fieldErrors.properties?.bankName?.errors[0] as
          | BankAccountsValidationKey
          | undefined,
        bankAccountType: fieldErrors.properties?.bankAccountType
          ?.errors[0] as BankAccountsValidationKey | undefined,
        accountCurrency: fieldErrors.properties?.accountCurrency
          ?.errors[0] as BankAccountsValidationKey | undefined,
        accountEmail: fieldErrors.properties?.accountEmail?.errors[0] as
          | BankAccountsValidationKey
          | undefined,
        openingBalance: fieldErrors.properties?.openingBalance
          ?.errors[0] as BankAccountsValidationKey | undefined,
        accountName: fieldErrors.properties?.accountName?.errors[0] as
          | BankAccountsValidationKey
          | undefined,
      },
      fields: rawFields,
    }
  }
  const {
    bankName,
    accountNumber,
    bankAccountType,
    accountCurrency,
    accountEmail,
    openingBalance,
    accountName,
  } = validatedFields.data

  const integrityCheck = await checkDuplicateAccount({
    accountNumber,
    accountName,
    userId,
  })
  if (integrityCheck.isDuplicate) {
    return {
      success: false,
      messageKey: "ServerMessages.bankAccounts.validationError",
      message: "Validation error",
      error: integrityCheck.errors,
      fields: rawFields,
    }
  }

  try {
    await db.insert(bankAccounts).values({
      accountNumber: accountNumber!,
      bankName: bankName!,
      bankAccountType: bankAccountType!,
      accountCurrency,
      accountEmail,
      openingBalance: openingBalance.toString(),
      accountName,
      userId,
    })

    revalidatePath("/bank-accounts")
    return {
      success: true,
      messageKey: "ServerMessages.bankAccounts.created",
      message: "New bank account added successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error creating new bank account:", error)

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error"
    return {
      success: false,
      messageKey: "ServerMessages.errors.unexpected",
      message: errorMessage,
      fields: rawFields,
    }
  }
}

export const deleteBankAccount = async (
  id: number
): Promise<BankAccountDeleteResult> => {
  const userId = await getSessionUserId()
  if (!userId) {
    return {
      success: false,
      messageKey: "ServerMessages.errors.unauthorized",
      message: "Unauthorized: a valid session is required",
    }
  }

  try {
    const [result] = await db
      .update(bankAccounts)
      .set({ deletedAt: sql`CURRENT_TIMESTAMP` })
      .where(and(eq(bankAccounts.id, id), eq(bankAccounts.userId, userId)))

    if (result.affectedRows === 0) {
      return {
        success: false,
        messageKey: "ServerMessages.bankAccounts.notFound",
        message: "Bank account not found",
      }
    }

    revalidatePath("/bank-accounts")
    return {
      success: true,
      messageKey: "ServerMessages.bankAccounts.deleted",
      message: "Bank account deleted",
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error"

    return {
      success: false,
      messageKey: "ServerMessages.errors.unexpected",
      message: errorMessage,
    }
  }
}

export const updateBankAccount = async (
  prevState: BankAccountActionState,
  formData: FormData
): Promise<UpdateBankAccount | undefined> => {
  const idRaw = formData.get("id")?.toString()
  const bankAccountId = idRaw ? parseInt(idRaw, 10) : null
  const rawFields = {
    bankName: formData.get("bankName")?.toString() || "",
    accountNumber: formData.get("accountNumber")?.toString() || "",
    bankAccountType: formData.get("bankAccountType")?.toString() || "",
    accountCurrency: formData.get("currency")?.toString() || "",
    accountEmail: formData.get("email")?.toString() || "",
    openingBalance: formData.get("openingBalance")?.toString() || "",
    accountName: formData.get("accountName")?.toString() || "",
  }
  if (!bankAccountId || isNaN(bankAccountId)) {
    return {
      success: false,
      messageKey: "ServerMessages.bankAccounts.missingId",
      message: "Missing or invalid Bank Account ID",
      fields: rawFields,
    }
  }

  const userId = await getSessionUserId()
  if (!userId) {
    return {
      success: false,
      messageKey: "ServerMessages.errors.unauthorized",
      message: "Unauthorized: a valid session is required",
      fields: rawFields,
    }
  }

  const validatedFields = bankAccountSchema.safeParse(rawFields)

  if (!validatedFields.success) {
    const fieldErrors = z.treeifyError(validatedFields.error)
    return {
      success: false,
      messageKey: "ServerMessages.bankAccounts.invalidFormData",
      message: "Invalid form data",
      error: {
        accountNumber: fieldErrors.properties?.accountNumber
          ?.errors[0] as BankAccountsValidationKey | undefined,
        bankName: fieldErrors.properties?.bankName?.errors[0] as
          | BankAccountsValidationKey
          | undefined,
        bankAccountType: fieldErrors.properties?.bankAccountType
          ?.errors[0] as BankAccountsValidationKey | undefined,
        accountCurrency: fieldErrors.properties?.accountCurrency
          ?.errors[0] as BankAccountsValidationKey | undefined,
        accountEmail: fieldErrors.properties?.accountEmail?.errors[0] as
          | BankAccountsValidationKey
          | undefined,
        openingBalance: fieldErrors.properties?.openingBalance
          ?.errors[0] as BankAccountsValidationKey | undefined,
        accountName: fieldErrors.properties?.accountName?.errors[0] as
          | BankAccountsValidationKey
          | undefined,
      },
      fields: rawFields,
    }
  }

  const {
    bankName,
    accountNumber,
    bankAccountType,
    accountCurrency,
    accountEmail,
    openingBalance,
    accountName,
  } = validatedFields.data

  const integrityCheck = await checkDuplicateAccount({
    accountNumber,
    accountName,
    id: bankAccountId,
    userId,
  })
  if (integrityCheck.isDuplicate) {
    return {
      success: false,
      messageKey: "ServerMessages.bankAccounts.validationError",
      message: "Validation error",
      error: integrityCheck.errors,
      fields: rawFields,
    }
  }

  try {
    const [updateResult] = await db
      .update(bankAccounts)
      .set({
        accountNumber: accountNumber!,
        bankName: bankName!,
        bankAccountType: bankAccountType!,
        accountCurrency,
        accountEmail,
        openingBalance: openingBalance.toString(),
        accountName,
      })
      .where(
        and(eq(bankAccounts.id, bankAccountId), eq(bankAccounts.userId, userId))
      )

    if (updateResult.affectedRows === 0) {
      return {
        success: false,
        messageKey: "ServerMessages.bankAccounts.notFound",
        message: "Bank account not found",
        fields: rawFields,
      }
    }

    revalidatePath("/bank-accounts")

    return {
      success: true,
      messageKey: "ServerMessages.bankAccounts.updated",
      message: "Bank account updated successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error updating bank account:", error)

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error"
    return {
      success: false,
      messageKey: "ServerMessages.errors.unexpected",
      message: errorMessage,
      fields: rawFields,
    }
  }
}

interface ValidateDuplicateProps {
  accountNumber: string
  accountName: string
  id?: number | null
  userId: number
}

export async function checkDuplicateAccount({
  accountNumber,
  accountName,
  id,
  userId,
}: ValidateDuplicateProps) {
  let searchCondition = and(
    eq(bankAccounts.userId, userId),
    or(
      eq(bankAccounts.accountNumber, accountNumber),
      eq(bankAccounts.accountName, accountName)
    )
  )

  if (id) {
    searchCondition = and(searchCondition, ne(bankAccounts.id, id))
  }

  const existingAccount = await db
    .select()
    .from(bankAccounts)
    .where(searchCondition)
    .then((res) => res[0])

  if (existingAccount) {
    const errors: Partial<Record<"accountNumber" | "accountName", BankAccountsValidationKey>> = {}

    if (existingAccount.accountNumber === accountNumber) {
      errors.accountNumber =
        "Validation.bankAccounts.accountNumberDuplicate"
    }
    if (existingAccount.accountName === accountName) {
      errors.accountName = "Validation.bankAccounts.accountNameDuplicate"
    }

    return { isDuplicate: true, errors }
  }

  return { isDuplicate: false, errors: {} }
}
