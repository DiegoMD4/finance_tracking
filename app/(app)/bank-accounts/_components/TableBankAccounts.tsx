"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { BankAccounts } from "@/types/bank-accounts.types"
import BankAccountTableActions from "./ActionsBankAccountTable"
import { formatCurrency, formatDate, type Currency } from "@/lib/utils"
import { useLocale, useTranslations } from "next-intl"

interface InventoryItemsTableProps {
  data: BankAccounts[]
}

export function BankAccountsTable({ data }: InventoryItemsTableProps) {
  const t = useTranslations("BankAccounts.table")
  const tTypes = useTranslations("BankAccounts.accountTypesShort")
  const locale = useLocale()

  const accountTypeLabel = (key: string | null) => {
    if (key === "savings" || key === "checking" || key === "payroll") {
      return tTypes(key)
    }

    return key ?? "—"
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("accountName")}</TableHead>
          <TableHead>{t("bank")}</TableHead>
          <TableHead>{t("accountNumber")}</TableHead>
          <TableHead>{t("email")}</TableHead>
          <TableHead>{t("type")}</TableHead>
          <TableHead>{t("currency")}</TableHead>
          <TableHead>{t("openingBalance")}</TableHead>
          <TableHead>{t("createdAt")}</TableHead>
          <TableHead className="text-right">{t("actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length > 0 ? (
          data?.map((element: BankAccounts) => (
            <TableRow key={element.id}>
              <TableCell>{element.accountName}</TableCell>
              <TableCell>{element.bankName}</TableCell>
              <TableCell className="font-medium">
                {element.accountNumber}
              </TableCell>
              <TableCell className="font-medium">
                {element.accountEmail}
              </TableCell>
              <TableCell>{accountTypeLabel(element.bankAccountType)}</TableCell>
              <TableCell>{element.accountCurrency}</TableCell>
              <TableCell>
                {formatCurrency(
                  element.openingBalance,
                  (element.accountCurrency ?? "HNL") as Currency,
                  locale
                )}
              </TableCell>
              <TableCell>{formatDate(element.createdAt, locale)}</TableCell>
              <TableCell className="text-right">
                <BankAccountTableActions bankAccount={element} />
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell className="text-center" colSpan={9}>
              {t("empty")}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
