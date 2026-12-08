"use client"
import { Button } from "@/components/ui/button"
import {
  FieldGroup,
  FieldSet,
  FieldLegend,
  FieldDescription,
  Field,
  FieldLabel,
  FieldSeparator,
  FieldError,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { useActionState, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { useTranslations } from "next-intl"
import {
  BankAccountActionState,
  BankAccounts,
} from "@/types/bank-accounts.types"
import {
  createBankAccount,
  updateBankAccount,
} from "../../../../server/bank-accounts/actions"

interface FormBankAccountsProps {
  bankAccount?: BankAccounts
  formType?: "CREATE" | "EDIT" | "VIEW"
  name?: string
}

export default function FormBankAccounts({
  bankAccount,
  formType = "CREATE",
  name,
}: FormBankAccountsProps) {
  const t = useTranslations("BankAccounts.form")
  const tTypes = useTranslations("BankAccounts.accountTypes")
  const tRoot = useTranslations()
  const [balance, setBalance] = useState<string>(() => {
    return bankAccount?.openingBalance?.toString() ?? ""
  })
  const router = useRouter()
  const formDispatcher = async (
    prevState: BankAccountActionState,
    formData: FormData
  ) => {
    if (formType === "EDIT") {
      return updateBankAccount(prevState, formData)
    }

    return createBankAccount(prevState, formData)
  }
  const [state, formAction, isPending] = useActionState(formDispatcher, null)

  // Evita repetir el toast si un refresh cambia la identidad del traductor.
  const lastHandledState = useRef<typeof state>(null)

  useEffect(() => {
    if (!state || state === lastHandledState.current) return

    lastHandledState.current = state

    const message = state.messageKey ? tRoot(state.messageKey) : state.message

    if (state.success) {
      toast.success(message)
      return router.push("/bank-accounts")
    } else {
      toast.error(message)
    }
  }, [state, router, tRoot])

  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    const cleanedValue = inputValue.replace(/[^0-9.,]/g, "")

    setBalance(cleanedValue)
  }

  return (
    <form
      className="flex flex-row justify-center"
      action={formAction}
      autoComplete="off"
    >
      {bankAccount?.id && (
        <input type="hidden" name="id" value={bankAccount.id} />
      )}
      <FieldGroup>
        <FieldSet>
          <FieldLegend>
            {name ? `${decodeURIComponent(name)}` : t("newTitle")}
          </FieldLegend>
          <FieldDescription>{t("description")}</FieldDescription>
          <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="checkout-bank-name">
                {t("bankName")}
              </FieldLabel>

              <Input
                id="checkout-bank-name"
                placeholder={t("bankNamePlaceholder")}
                name="bankName"
                autoComplete="off"
                defaultValue={bankAccount?.bankName ?? state?.fields.bankName}
                aria-invalid={!!state?.error?.bankName}
              />
              {!state?.success && (
                <FieldError>
                  {state?.error?.bankName ? tRoot(state.error.bankName) : null}
                </FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="checkout-account-name">
                {t("accountName")}
              </FieldLabel>

              <Input
                id="checkout-account-name"
                placeholder={t("accountNamePlaceholder")}
                name="accountName"
                autoComplete="off"
                defaultValue={
                  bankAccount?.accountName ?? state?.fields.accountName
                }
                aria-invalid={!!state?.error?.accountName}
              />
              {!state?.success && (
                <FieldError>
                  {state?.error?.accountName
                    ? tRoot(state.error.accountName)
                    : null}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="checkout-account-number">
                {t("accountNumber")}
              </FieldLabel>

              <Input
                id="checkout-account-number"
                placeholder={t("accountNumberPlaceholder")}
                name="accountNumber"
                autoComplete="off"
                defaultValue={
                  bankAccount?.accountNumber ?? state?.fields.accountNumber
                }
                aria-invalid={!!state?.error?.accountNumber}
              />
              <FieldDescription>{t("accountNumberHint")}</FieldDescription>
              {!state?.success && (
                <FieldError>
                  {state?.error?.accountNumber
                    ? tRoot(state.error.accountNumber)
                    : null}
                </FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="checkout-email">{t("email")}</FieldLabel>

              <Input
                id="checkout-email"
                placeholder={t("emailPlaceholder")}
                name="email"
                autoComplete="off"
                inputMode="email"
                defaultValue={
                  bankAccount?.accountEmail ?? state?.fields?.accountEmail
                }
                aria-invalid={!!state?.error?.accountEmail}
              />
              <FieldDescription>{t("emailHint")}</FieldDescription>
              <FieldError>
                {state?.error?.accountEmail
                  ? tRoot(state.error.accountEmail)
                  : null}
              </FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="checkout-account-type">
                {t("accountType")}
              </FieldLabel>

              <Select
                name="bankAccountType"
                defaultValue={
                  bankAccount?.bankAccountType ?? state?.fields.bankAccountType
                }
              >
                <SelectTrigger
                  id="checkout-account-type"
                  aria-invalid={!!state?.error?.bankAccountType}
                >
                  <SelectValue placeholder={t("accountTypePlaceholder")} />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    <SelectItem value="savings">{tTypes("savings")}</SelectItem>
                    <SelectItem value="checking">
                      {tTypes("checking")}
                    </SelectItem>
                    <SelectItem value="payroll">{tTypes("payroll")}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              {state?.error?.bankAccountType && (
                <FieldError>
                  {tRoot(state.error.bankAccountType)}
                </FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="checkout-currency">
                {t("currency")}
              </FieldLabel>

              <Select
                name="currency"
                defaultValue={
                  bankAccount?.accountCurrency ?? state?.fields.accountCurrency
                }
              >
                <SelectTrigger
                  id="checkout-currency"
                  aria-invalid={!!state?.error?.accountCurrency}
                >
                  <SelectValue placeholder={t("currencyPlaceholder")} />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    <SelectItem value="HNL">
                      {t("currencyOptions.HNL")}
                    </SelectItem>
                    <SelectItem value="USD">
                      {t("currencyOptions.USD")}
                    </SelectItem>
                    <SelectItem value="EUR">
                      {t("currencyOptions.EUR")}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              {state?.error?.accountCurrency && (
                <FieldError>
                  {tRoot(state.error.accountCurrency)}
                </FieldError>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="checkout-balance">
                {t("openingBalance")}
              </FieldLabel>

              <Input
                id="checkout-balance"
                placeholder={t("openingBalancePlaceholder")}
                name="openingBalance"
                autoComplete="off"
                inputMode="decimal"
                value={balance}
                onChange={handleBalanceChange}
                aria-invalid={!!state?.error?.openingBalance}
              />

              <FieldError>
                {state?.error?.openingBalance
                  ? tRoot(state.error.openingBalance)
                  : null}
              </FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>
        <FieldSeparator />

        <Field orientation="horizontal">
          <Button type="submit" className="cursor-pointer" disabled={isPending}>
            {isPending ? t("submitting") : t("submit")}
          </Button>

          <Button
            variant="secondary"
            type="button"
            className="cursor-pointer"
            asChild
            disabled={isPending}
          >
            <Link href="/bank-accounts" className="cursor-pointer">
              {t("cancel")}
            </Link>
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
