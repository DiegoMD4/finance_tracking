import { Skeleton } from "@/components/ui/skeleton"
import {
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Table,
} from "@/components/ui/table"
import { getTranslations } from "next-intl/server"

export async function SkeletonTable() {
  const t = await getTranslations("BankAccounts.table")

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
        {Array.from({ length: 10 }).map((_, index) => (
          <TableRow key={index}>
            <TableCell>
              <Skeleton className="h-4 w-32" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell className="flex justify-end text-right">
              <Skeleton className="h-4 w-12" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
