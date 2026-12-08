"use client"

import { Button } from "@/components/ui/button"
import { DatePickerSimple } from "@/components/ui/datepicker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createTransaction } from "@/server/transactions/actions"
import { BankAccounts } from "@/types/bank-accounts.types"
import { Category } from "@/types/categories.types"
import {
  Transaction,
  TransactionsActionState,
} from "@/types/transactions.types"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect, useMemo, useRef } from "react"
import { toast } from "sonner"
import { useTranslations } from "next-intl"


interface FormTransactionProps {
  bankAccounts: BankAccounts[]
  categories: Category[]
  transaction?: Transaction
  formType?: "VIEW" | "NEW"
}

export default function FormTransaction({
  bankAccounts,
  categories,
  transaction,
  formType = "NEW",
}: FormTransactionProps) {
  const t = useTranslations("Transactions.form")
  const tTypes = useTranslations("Transactions.types")
  const tRoot = useTranslations()
  const router = useRouter()
  const hasAccounts = useMemo(() => bankAccounts.length > 0, [bankAccounts])

  const formDispatcher = async (
    prevState: TransactionsActionState,
    formData: FormData
  ) => {
    return createTransaction(prevState, formData)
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
      router.push("/transactions")
      return
    }

    toast.error(message)
  }, [state, router, tRoot])

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value
    const cleanedValue = inputValue.replace(/[^0-9.,]/g, "")
    event.target.value = cleanedValue
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-y-4 md:grid-cols-2">
        <span>
          <FieldLegend>
            {formType === "NEW" ? t("newTitle") : t("detailTitle")}
          </FieldLegend>
          <FieldDescription>{t("description")}</FieldDescription>
        </span>
      </div>

      <form
        className="flex flex-row justify-center pt-4"
        action={formAction}
        autoComplete="off"
      >
        <FieldGroup>
          <FieldSet>
            <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="checkout-account">
                  {t("bankAccount")}
                </FieldLabel>
                <Select
                  name="accountId"
                  defaultValue={
                    transaction?.accountId.toString() ??
                    state?.fields?.accountId
                  }
                >
                  <SelectTrigger
                    disabled={formType === 'VIEW'}
                    id="checkout-account"
                    aria-invalid={!!state?.error?.accountId}
                  >
                    <SelectValue
                      placeholder={
                        hasAccounts
                          ? t("selectAccount")
                          : t("noAccountsPlaceholder")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectGroup>
                      {bankAccounts.map((account) => (
                        <SelectItem
                          key={account.id}
                          value={account.id.toString()}
                        >
                          {account.accountName || t("unnamedAccount")} -{" "}
                          {account.bankName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {!hasAccounts && (
                  <FieldDescription>{t("noAccountsHint")}</FieldDescription>
                )}
                <FieldError>
                  {state?.error?.accountId
                    ? tRoot(state.error.accountId)
                    : null}
                </FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="checkout-transaction-type">
                  {t("transactionType")}
                </FieldLabel>
                <Select
                  name="transactionType"
                  defaultValue={
                    transaction?.transactionType ??
                    state?.fields?.transactionType
                  }
                >
                  <SelectTrigger
                    id="checkout-transaction-type"
                    aria-invalid={!!state?.error?.transactionType}
                  >
                    <SelectValue
                      placeholder={t("transactionTypePlaceholder")}
                    />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectGroup>
                      <SelectItem value="income">
                        {tTypes("income")}
                      </SelectItem>
                      <SelectItem value="expense">
                        {tTypes("expense")}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError>
                  {state?.error?.transactionType
                    ? tRoot(state.error.transactionType)
                    : null}
                </FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="checkout-amount">
                  {t("amount")}
                </FieldLabel>
                <Input
                  id="checkout-amount"
                  name="amount"
                  inputMode="decimal"
                  placeholder="0.00"
                  defaultValue={transaction?.amount ?? state?.fields?.amount}
                  onChange={handleAmountChange}
                  aria-invalid={!!state?.error?.amount}
                />
                <FieldDescription>{t("amountHint")}</FieldDescription>
                <FieldError>
                  {state?.error?.amount ? tRoot(state.error.amount) : null}
                </FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="checkout-transaction-currency">
                  {t("currency")}
                </FieldLabel>
                <Select
                  name="transactionCurrency"
                  defaultValue={
                    transaction?.transactionCurrency ??
                    state?.fields?.transactionCurrency ??
                    "HNL"
                  }
                >
                  <SelectTrigger
                    id="checkout-transaction-currency"
                    aria-invalid={!!state?.error?.transactionCurrency}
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
                <FieldDescription>{t("currencyHint")}</FieldDescription>
                <FieldError>
                  {state?.error?.transactionCurrency
                    ? tRoot(state.error.transactionCurrency)
                    : null}
                </FieldError>
              </Field>
              <Field>
                <DatePickerSimple
                  label={t("transactionDate")}
                  name="transactionDate"
                />
                <FieldDescription>{t("transactionDateHint")}</FieldDescription>
                <FieldError>
                  {state?.error?.transactionDate
                    ? tRoot(state.error.transactionDate)
                    : null}
                </FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="checkout-categoryId">
                  {t("category")}
                </FieldLabel>
                <Select
                  name="categoryId"
                  defaultValue={
                    transaction?.categoryId?.toString() ??
                    state?.fields?.categoryId
                  }
                >
                  <SelectTrigger
                    id="checkout-categoryId"
                    aria-invalid={!!state?.error?.categoryId}
                  >
                    <SelectValue placeholder={t("categoryPlaceholder")}>
                      {transaction?.categoryName}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectGroup>
                      {categories.map((cat) => (
                        <SelectItem
                          value={cat.categoryId.toString()}
                          key={cat.categoryId}
                        >
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError>
                  {state?.error?.categoryId
                    ? tRoot(state.error.categoryId)
                    : null}
                </FieldError>
              </Field>

              <Field className="md:col-span-2">
                <FieldLabel htmlFor="checkout-description">
                  {t("descriptionField")}
                </FieldLabel>
                <Input
                  id="checkout-description"
                  name="transactionDescription"
                  placeholder={t("descriptionPlaceholder")}
                  defaultValue={
                    transaction?.transactionDescription ??
                    state?.fields?.transactionDescription
                  }
                  aria-invalid={!!state?.error?.transactionDescription}
                />
                <FieldDescription>{t("descriptionHint")}</FieldDescription>
                <FieldError>
                  {state?.error?.transactionDescription
                    ? tRoot(state.error.transactionDescription)
                    : null}
                </FieldError>
              </Field>
            </FieldGroup>
          </FieldSet>

          <FieldSeparator />
          <Field orientation="horizontal">
            {formType === "NEW" && (
              <Button
                type="submit"
                className="cursor-pointer"
                disabled={isPending || !hasAccounts}
              >
                {isPending ? t("submitting") : t("submit")}
              </Button>
            )}

            <Button
              variant="secondary"
              type="button"
              className="cursor-pointer"
              asChild
              disabled={isPending}
            >
              <Link href="/transactions" className="cursor-pointer">
                {t("cancel")}
              </Link>
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </>
  )
}
