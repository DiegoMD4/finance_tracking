import { cookies } from "next/headers"

import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  type Locale,
} from "@/i18n/config"

/**
 * Guarda el idioma activo en la cookie `locale`.
 * Solo puede llamarse desde un Server Action o un Route Handler.
 */
export async function setLocaleCookie(locale: Locale): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(LOCALE_COOKIE, locale, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    path: "/",
  })
}
