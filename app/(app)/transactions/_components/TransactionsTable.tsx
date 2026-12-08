"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn, formatCurrency, formatDate, type Currency } from "@/lib/utils"
import { TransactionListItem } from "@/types/transactions.types"
import TransactionsActions from "./TransactionsActions"
import { useLocale, useTranslations } from "next-intl"

interface TransactionsTableProps {
  data: TransactionListItem[]
}

export function TransactionsTable({ data }: TransactionsTableProps) {
  const t = useTranslations("Transactions.table")
  const tTypes = useTranslations("Transactions.types")
  const locale = useLocale()

  const typeLabel = (type: string) =>
    type === "income" || type === "expense" ? tTypes(type) : type

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("description")}</TableHead>

          <TableHead>{t("category")}</TableHead>
          <TableHead>{t("account")}</TableHead>
          <TableHead>{t("bank")}</TableHead>
          <TableHead>{t("type")}</TableHead>
          <TableHead>{t("amount")}</TableHead>
          <TableHead>{t("createdAt")}</TableHead>
          <TableHead className="text-right">{t("actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length > 0 ? (
          data.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell>{transaction.transactionDescription || "-"}</TableCell>

              <TableCell>{transaction.categoryName || "-"}</TableCell>

              <TableCell>
                {transaction.accountName || t("unnamedAccount")}
              </TableCell>
              <TableCell>{transaction.bankName || t("unknownBank")}</TableCell>
              <TableCell
                className={cn(
                  "capitalize",
                  transaction.transactionType.toLowerCase() === "expense"
                    ? "text-red-500"
                    : "text-emerald-500"
                )}
              >
                {typeLabel(transaction.transactionType)}
              </TableCell>
              <TableCell className="font-medium">
                {`${formatCurrency(transaction.amount, transaction.transactionCurrency as Currency, locale)}`}
              </TableCell>
              <TableCell>{formatDate(transaction.transactionDate, locale)}</TableCell>
              <TableCell className="text-right">
                <TransactionsActions transaction={transaction} />
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell className="text-center" colSpan={8}>
              {t("empty")}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
