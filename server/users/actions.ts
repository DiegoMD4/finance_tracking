"use server"

import { signInSchema, SignInFields, signUpSchema } from "@/app/(auth)/schema"
import { db } from "@/db"
import { users } from "@/db/schema/schema"
import { defaultLocale, isLocale, locales } from "@/i18n/config"
import { setSessionCookie, clearSessionCookie } from "@/lib/jwt"
import { setLocaleCookie } from "@/lib/locale"
import {
  CreateUser,
  LoginUser,
  UpdateDefaultCurrency,
  UpdateDefaultLanguage,
  UpdateSettings,
  UserActionState,
  AuthValidationKey,
} from "@/types/users.types"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getSessionUserInfo } from "@/server/session"
import { getUserById } from "@/server/users/queries"
import { getSessionUserId } from "@/lib/jwt"

const DEMO_USER_ID = 1

const currencySchema = z.enum(["HNL", "USD", "EUR"])
const languageSchema = z.enum(locales)

export const createUser = async (
  prevState: UserActionState,
  formData: FormData
): Promise<CreateUser> => {
  const rawFields = {
    name: formData.get("name")?.toString() || "",
    email: formData.get("email")?.toString() || "",
    password: formData.get("password")?.toString() || "",
    confirmPassword: formData.get("confirmPassword")?.toString() || "",
  }

  const validatedFields = signUpSchema.safeParse(rawFields)

  if (!validatedFields.success) {
    const fieldErrors = z.treeifyError(validatedFields.error)
    return {
      success: false,
      messageKey: "ServerMessages.auth.invalidFormData",
      message: "Invalid form data",
      error: {
        name: fieldErrors.properties?.name?.errors[0] as
          | AuthValidationKey
          | undefined,
        email: fieldErrors.properties?.email?.errors[0] as
          | AuthValidationKey
          | undefined,
        password: fieldErrors.properties?.password?.errors[0] as
          | AuthValidationKey
          | undefined,
        confirmPassword: fieldErrors.properties?.confirmPassword
          ?.errors[0] as AuthValidationKey | undefined,
      },
      fields: rawFields,
    }
  }

  const { name, email, password } = validatedFields.data

  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .then((res) => res[0])

  if (existingUser) {
    return {
      success: false,
      messageKey: "ServerMessages.auth.validationError",
      message: "Validation error",
      error: { email: "Validation.auth.emailAlreadyRegistered" },
      fields: rawFields,
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  try {
    await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
    })

    return {
      success: true,
      messageKey: "ServerMessages.auth.accountCreated",
      message: "Account created successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error creating user:", error)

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

export const loginUser = async (
  prevState: UserActionState,
  formData: FormData
): Promise<LoginUser> => {
  const rawFields: SignInFields = {
    email: formData.get("email")?.toString() || "",
    password: formData.get("password")?.toString() || "",
  }

  const validatedFields = signInSchema.safeParse(rawFields)

  if (!validatedFields.success) {
    const fieldErrors = z.treeifyError(validatedFields.error)
    return {
      success: false,
      messageKey: "ServerMessages.auth.invalidFormData",
      message: "Invalid form data",
      error: {
        email: fieldErrors.properties?.email?.errors[0] as
          | AuthValidationKey
          | undefined,
        password: fieldErrors.properties?.password?.errors[0] as
          | AuthValidationKey
          | undefined,
      },
      fields: rawFields,
    }
  }

  const { email, password } = validatedFields.data

  try {
    const user = await db
      .select({
        id: users.id,
        password: users.password,
        userName: users.name,
        defaultLanguage: users.defaultLanguage,
      })
      .from(users)
      .where(eq(users.email, email))
      .then((res) => res[0])

    const passwordMatches = user
      ? await bcrypt.compare(password, user.password)
      : false

    if (!user || !passwordMatches) {
      return {
        success: false,
        messageKey: "ServerMessages.auth.invalidCredentials",
        message: "Invalid email or password",
        fields: rawFields,
      }
    }

    await setSessionCookie(user.id)
    await setLocaleCookie(
      isLocale(user.defaultLanguage) ? user.defaultLanguage : defaultLocale
    )
    revalidatePath("/dashboard")
    return {
      success: true,
      messageKey: "ServerMessages.auth.loggedIn",
      message: "Logged in successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error logging in:", error)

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

export async function loginAsDemo(): Promise<void> {
  await setSessionCookie(DEMO_USER_ID)

  const demoUser = await getUserById(DEMO_USER_ID)
  await setLocaleCookie(demoUser.data?.defaultLanguage ?? defaultLocale)

  revalidatePath("/dashboard")
  redirect("/dashboard")
}

export async function logout(): Promise<void> {
  await clearSessionCookie()
  redirect("/")
}

export async function getSessionStatus(): Promise<
  "authenticated" | "unauthenticated" | "db-unavailable"
> {
  const info = await getSessionUserInfo()
  return info.status
}

export const updateDefaultCurrency = async (
  prevState: UpdateDefaultCurrency | null | undefined,
  formData: FormData
): Promise<UpdateDefaultCurrency> => {
  const rawFields = {
    currency: formData.get("currency")?.toString() || "",
  }

  const userId = await getSessionUserId()
  if (!userId) {
    return {
      success: false,
      message: "Unauthorized: a valid session is required",
      fields: rawFields,
    }
  }

  const validatedFields = currencySchema.safeParse(rawFields.currency)

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid currency",
      error: {
        currency: "Currency must be HNL, USD, or EUR",
      },
      fields: rawFields,
    }
  }

  const currency = validatedFields.data

  try {
    await db.update(users).set({ defaultCurrency: currency }).where(eq(users.id, userId))

    revalidatePath("/settings")
    revalidatePath("/dashboard")

    return {
      success: true,
      message: "Default currency updated successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error updating default currency:", error)

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error"
    return { success: false, message: errorMessage, fields: rawFields }
  }
}

export const updateDefaultLanguage = async (
  prevState: UpdateDefaultLanguage | null | undefined,
  formData: FormData
): Promise<UpdateDefaultLanguage> => {
  const rawFields = {
    language: formData.get("language")?.toString() || "",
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

  const validatedFields = languageSchema.safeParse(rawFields.language)

  if (!validatedFields.success) {
    return {
      success: false,
      messageKey: "ServerMessages.errors.invalidLanguage",
      message: "Invalid language",
      error: {
        language: "Validation.language.invalid",
      },
      fields: rawFields,
    }
  }

  const language = validatedFields.data

  try {
    await db
      .update(users)
      .set({ defaultLanguage: language })
      .where(eq(users.id, userId))

    await setLocaleCookie(language)

    // El idioma afecta al layout raíz (`<html lang>` y provider), no solo a Settings.
    revalidatePath("/", "layout")

    return {
      success: true,
      messageKey: "ServerMessages.settings.languageUpdated",
      message: "Default language updated successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error updating default language:", error)

    return {
      success: false,
      messageKey: "ServerMessages.errors.unexpected",
      message: error instanceof Error ? error.message : "Unknown error",
      fields: rawFields,
    }
  }
}

export const updateSettings = async (
  prevState: UpdateSettings | null | undefined,
  formData: FormData
): Promise<UpdateSettings> => {
  const rawFields = {
    currency: formData.get("currency")?.toString() || "",
    language: formData.get("language")?.toString() || "",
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

  const currencyResult = currencySchema.safeParse(rawFields.currency)
  const languageResult = languageSchema.safeParse(rawFields.language)

  if (!currencyResult.success || !languageResult.success) {
    return {
      success: false,
      messageKey: !currencyResult.success
        ? "ServerMessages.errors.invalidCurrency"
        : "ServerMessages.errors.invalidLanguage",
      message: !currencyResult.success ? "Invalid currency" : "Invalid language",
      error: {
        ...(currencyResult.success
          ? {}
          : { currency: "Validation.currency.invalid" as const }),
        ...(languageResult.success
          ? {}
          : { language: "Validation.language.invalid" as const }),
      },
      fields: rawFields,
    }
  }

  const currency = currencyResult.data
  const language = languageResult.data

  try {
    await db
      .update(users)
      .set({ defaultCurrency: currency, defaultLanguage: language })
      .where(eq(users.id, userId))

    await setLocaleCookie(language)

    // El idioma afecta al layout raíz (`<html lang>` y provider).
    revalidatePath("/", "layout")

    return {
      success: true,
      messageKey: "ServerMessages.settings.updated",
      message: "Settings updated successfully",
      fields: rawFields,
    }
  } catch (error) {
    console.error("❌ Error updating settings:", error)

    return {
      success: false,
      messageKey: "ServerMessages.errors.unexpected",
      message: error instanceof Error ? error.message : "Unknown error",
      fields: rawFields,
    }
  }
}
