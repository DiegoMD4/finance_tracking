"use client"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { localeLabels, locales, type Locale } from "@/i18n/config"
import { CURRENCY_OPTIONS } from "@/lib/utils"
import { updateSettings } from "@/server/users/actions"
import type { UpdateSettings } from "@/types/users.types"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"

interface FormSettingsProps {
  currentCurrency: string
  currentLanguage: Locale
}

export function FormSettings({
  currentCurrency,
  currentLanguage,
}: FormSettingsProps) {
  const t = useTranslations("Settings")
  const tCurrencies = useTranslations("Currencies")
  const tRoot = useTranslations()
  const router = useRouter()

  const [state, formAction, isPending] = useActionState<
    UpdateSettings | null | undefined,
    FormData
  >(updateSettings, null)

  // Evita repetir el toast si un refresh cambia la identidad del traductor.
  const lastHandledState = useRef<UpdateSettings | null | undefined>(null)

  useEffect(() => {
    if (!state || state === lastHandledState.current) return

    lastHandledState.current = state

    const message = state.messageKey ? tRoot(state.messageKey) : state.message

    if (state.success) {
      toast.success(message)
      router.refresh()
      return
    }

    toast.error(message)
  }, [state, router, tRoot])

  return (
    <form action={formAction} className="flex flex-col gap-4" autoComplete="off">
      <FieldGroup>
        <FieldSet>
          <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="settings-currency">
                {t("currency.label")}
              </FieldLabel>
              <Select name="currency" defaultValue={currentCurrency}>
                <SelectTrigger id="settings-currency">
                  <SelectValue placeholder={t("currency.placeholder")} />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    {CURRENCY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {tCurrencies(option.value)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>{t("currency.description")}</FieldDescription>
              <FieldError>
                {state?.error?.currency ? tRoot(state.error.currency) : null}
              </FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="settings-language">
                {t("language.label")}
              </FieldLabel>
              <Select name="language" defaultValue={currentLanguage}>
                <SelectTrigger id="settings-language">
                  <SelectValue placeholder={t("language.placeholder")} />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    {locales.map((locale) => (
                      <SelectItem key={locale} value={locale}>
                        {localeLabels[locale]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>{t("language.description")}</FieldDescription>
              <FieldError>
                {state?.error?.language ? tRoot(state.error.language) : null}
              </FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>
      </FieldGroup>

      <FieldSeparator />
      <Field orientation="horizontal">
        <Button type="submit" className="cursor-pointer" disabled={isPending}>
          {isPending ? t("saving") : t("save")}
        </Button>
      </Field>
    </form>
  )
}
