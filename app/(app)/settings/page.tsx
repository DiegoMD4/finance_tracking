import { requireUserId } from "@/lib/jwt"
import { defaultLocale } from "@/i18n/config"
import {
  getUserDefaultCurrency,
  getUserDefaultLanguage,
} from "@/server/users/queries"
import { getTranslations } from "next-intl/server"
import { FormSettings } from "./_components/FormSettings"

export default async function SettingsPage() {
  const userId = await requireUserId()
  const t = await getTranslations("Settings")

  const [currencyResult, languageResult] = await Promise.all([
    getUserDefaultCurrency(userId),
    getUserDefaultLanguage(userId),
  ])

  const currentCurrency = currencyResult.data ?? "HNL"
  const currentLanguage = languageResult.data ?? defaultLocale

  return (
    <section>
      <header className="flex flex-row justify-between items-start">
        <h1>{t("title")}</h1>
      </header>

      <div className="mt-8">
        <FormSettings
          currentCurrency={currentCurrency}
          currentLanguage={currentLanguage}
        />
      </div>
    </section>
  )
}
