"use client"
import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  CollapsibleTrigger,
  CollapsibleContent,
  Collapsible,
} from "@/components/ui/collapsible"
import { formatCurrency, formatDate, type Currency } from "@/lib/utils"

import { BankAccounts } from "@/types/bank-accounts.types"
import { ChevronDownIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useLocale, useTranslations } from "next-intl"
import ConfirmDeleteBankAccount from "./ConfirmDeleteBankAccount"

interface BankAccountsCardProps {
  data: BankAccounts[]
}

export default function BankAccountsCard({ data }: BankAccountsCardProps) {
  const t = useTranslations("BankAccounts.card")
  const tTypes = useTranslations("BankAccounts.accountTypesShort")
  const tDelete = useTranslations("BankAccounts.delete")
  const locale = useLocale()
  const [isPending] = useTransition()
  const router = useRouter()
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [deleteTargetId, setDeleteTargetId] = React.useState<number | null>(null)

  const handleOpenDeleteDialog = (id: number) => {
    setDeleteTargetId(id)
    setDeleteDialogOpen(true)
  }

  const accountTypeLabel = (key: string | null) => {
    if (key === "savings" || key === "checking" || key === "payroll") {
      return tTypes(key)
    }

    return key ?? "—"
  }

  if (data.length === 0) {
    return (
      <p className="px-2 text-sm text-muted-foreground">{t("empty")}</p>
    )
  }
  return (
    /* px-2 */
    <section className="flex flex-col gap-y-4">
      {data.map((element) => (
        <Card className="mx-auto w-full max-w-sm" key={element.id} size="sm">
          <CardContent className="px-1 py-0">
            <Collapsible className="rounded-md transition-colors data-[state=open]:bg-muted/40">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="group h-auto w-full justify-start px-4 py-3 text-left"
                >
                  <div className="flex max-w-[85%] flex-row items-start gap-x-4">
                    <span className="w-full truncate font-mono font-bold">
                      {element.accountName}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {element.accountNumber}
                    </span>
                  </div>
                  <ChevronDownIcon className="ml-auto h-4 w-4 shrink-0 opacity-50 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className="flex flex-col gap-y-4 p-4 pt-2 font-mono text-xs">
                <ul className="space-y-1.5 border-t border-muted/50 pt-3 text-muted-foreground">
                  <li className="flex justify-between">
                    <span>{t("bankName")}</span>
                    <span className="font-medium text-foreground">
                      {element.bankName}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>{t("currency")}</span>
                    <span className="font-medium text-foreground">
                      {element.accountCurrency}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>{t("accountType")}</span>
                    <span className="font-medium text-foreground capitalize">
                      {accountTypeLabel(element.bankAccountType)}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>{t("openingBalance")}</span>
                    <span className="font-bold text-foreground">
                      {formatCurrency(
                        element.openingBalance,
                        (element.accountCurrency ?? "HNL") as Currency,
                        locale
                      )}
                    </span>
                  </li>
                  {element.accountEmail && (
                    <li className="flex flex-col gap-y-0.5 pt-1">
                      <span>{t("email")}</span>
                      <span className="break-all text-foreground">
                        {element.accountEmail}
                      </span>
                    </li>
                  )}
                  <li className="flex justify-between pt-2 text-[10px] opacity-60">
                    <span>{t("created")}</span>
                    <span>{formatDate(element.createdAt, locale)}</span>
                  </li>
                </ul>

                <div className="flex w-full flex-row justify-end gap-3 pt-2">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      router.push(
                        `/bank-accounts/${element.accountName}?id=${element.id}`
                      )
                    }
                  >
                    {t("edit")}
                  </Button>
                  <Button
                    size="xs"
                    variant="destructive"
                    onClick={(e) => {
                      e.preventDefault()
                      handleOpenDeleteDialog(element.id)
                    }}
                  >
                    {isPending ? t("deleting") : t("delete")}
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>
      ))}

      {deleteTargetId && (
        <ConfirmDeleteBankAccount
          bankAccountId={deleteTargetId}
          bankAccountName={
            data.find((e) => e.id === deleteTargetId)?.accountName ??
            tDelete("defaultName")
          }
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            setDeleteDialogOpen(open)
            if (!open) setDeleteTargetId(null)
            return open
          }}
        />
      )}
    </section>
  )
}
