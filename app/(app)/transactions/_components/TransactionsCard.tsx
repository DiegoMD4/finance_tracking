"use client"

import { Card, CardContent } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"
import { cn, formatCurrency, formatDate, type Currency } from "@/lib/utils"
import { TransactionListItem } from "@/types/transactions.types"
import { ChevronDownIcon } from "lucide-react"
import TransactionsActions from "./TransactionsActions"
import { useLocale, useTranslations } from "next-intl"

interface TransactionsCardProps {
  data: TransactionListItem[]
}

export default function TransactionsCard({ data }: TransactionsCardProps) {
  const t = useTranslations("Transactions.card")
  const tTypes = useTranslations("Transactions.types")
  const locale = useLocale()

  const typeLabel = (type: string) =>
    type === "income" || type === "expense" ? tTypes(type) : type

  if (data.length === 0) {
    return (
      <p className="px-2 text-sm text-muted-foreground">{t("empty")}</p>
    )
  }

  return (
    /* px-2 */
    <section className="flex flex-col gap-y-4">
      {data.map((transaction) => (
        <Card
          className="mx-auto w-full max-w-sm"
          key={transaction.id}
          size="sm"
        >
          <CardContent className="px-1 py-0">
            <Collapsible className="rounded-md transition-colors data-[state=open]:bg-muted/40">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="group h-auto w-full justify-start px-4 py-3 text-left"
                >
                  <div className="flex max-w-[85%] flex-row items-start gap-x-4">
                    <span
                      className={cn(
                        "w-full truncate font-mono font-bold capitalize",
                        transaction.transactionType === "income"
                          ? "text-emerald-500"
                          : "text-red-500"
                      )}
                    >
                      {typeLabel(transaction.transactionType)}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-xs text-muted-foreground"
                        /*  transaction.transactionType === "income"
                          ? "text-emerald-500"
                          : "text-red-500" */
                      )}
                    >
                      {`${formatCurrency(transaction.amount, transaction.transactionCurrency as Currency, locale)}`}
                    </span>
                  </div>
                  <ChevronDownIcon className="ml-auto h-4 w-4 shrink-0 opacity-50 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className="flex flex-col gap-y-4 p-4 pt-2 font-mono text-xs">
                <ul className="space-y-1.5 border-t border-muted/50 pt-3 text-muted-foreground">
                  <li className="flex justify-between">
                    <span>{t("amount")}</span>
                    <span className="font-bold text-foreground">
                      {formatCurrency(
                        transaction.amount,
                        transaction.transactionCurrency as Currency,
                        locale
                      )}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>{t("type")}</span>
                    <span className="font-medium text-foreground capitalize">
                      {typeLabel(transaction.transactionType)}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>{t("account")}</span>
                    <span className="font-medium text-foreground">
                      {transaction.accountName || t("unnamedAccount")}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>{t("bank")}</span>
                    <span className="font-medium text-foreground">
                      {transaction.bankName || t("unknownBank")}
                    </span>
                  </li>
                  {transaction.categoryName && (
                    <li className="flex flex-col gap-y-0.5 pt-1">
                      <span>{t("source")}</span>
                      <span className="break-all text-foreground">
                        {transaction.categoryName}
                      </span>
                    </li>
                  )}
                  {transaction.transactionDescription && (
                    <li className="flex flex-col gap-y-0.5 pt-1">
                      <span>{t("description")}</span>
                      <span className="break-all text-foreground">
                        {transaction.transactionDescription}
                      </span>
                    </li>
                  )}
                  <li className="flex justify-between pt-2 text-[10px] opacity-60">
                    <span>{t("created")}</span>
                    <span>{formatDate(transaction.transactionDate, locale)}</span>
                  </li>
                </ul>

                <TransactionsActions
                  transaction={transaction}
                  variant="buttons"
                />
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}
