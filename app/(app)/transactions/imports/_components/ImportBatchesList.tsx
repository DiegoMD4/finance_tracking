"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Undo2 } from "lucide-react"

import { AlertDialogDestructive } from "@/components/ui/alert-dialog-destructive"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { undoImportBatch } from "@/server/transactions/actions"
import type { ImportBatchSummary } from "@/types/transactions.types"

const formatDateTime = (value: Date): string => {
  const date = new Date(value)
  const pad = (input: number) => String(input).padStart(2, "0")

  return `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}/${date.getUTCFullYear()} ${pad(
    date.getUTCHours()
  )}:${pad(date.getUTCMinutes())}`
}

export function ImportBatchesList({
  batches,
}: {
  batches: ImportBatchSummary[]
}) {
  const t = useTranslations("Transactions.imports")
  const tRoot = useTranslations()
  const router = useRouter()
  const [selected, setSelected] = useState<ImportBatchSummary | null>(null)

  if (batches.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>
  }

  const handleUndo = async () => {
    if (!selected) return

    try {
      const response = await undoImportBatch(selected.id)
      const message = response.messageKey
        ? tRoot(response.messageKey, response.messageParams)
        : response.message

      if (response.success) {
        toast.success(message)
        router.refresh()
      } else {
        toast.error(message)
      }
    } catch (error) {
      console.error(error)
      toast.error(t("undoError"))
    }
  }

  const fileLabel = selected?.fileName ?? t("dialog.thisFile")
  const description = selected
    ? t("dialog.description", {
        count: selected.savedCount,
        file: fileLabel,
        date: formatDateTime(selected.createdAt),
      })
    : ""

  return (
    <>
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("columns.importedAt")}</TableHead>
              <TableHead>{t("columns.file")}</TableHead>
              <TableHead>{t("columns.account")}</TableHead>
              <TableHead>{t("columns.rows")}</TableHead>
              <TableHead>{t("columns.saved")}</TableHead>
              <TableHead>{t("columns.skipped")}</TableHead>
              <TableHead>{t("columns.failed")}</TableHead>
              <TableHead>{t("columns.status")}</TableHead>
              <TableHead className="text-right">
                {t("columns.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.map((batch) => {
              const undone = batch.undoneAt !== null

              return (
                <TableRow key={batch.id}>
                  <TableCell className="whitespace-nowrap text-xs">
                    {formatDateTime(batch.createdAt)}
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate text-xs">
                    {batch.fileName ?? "—"}
                  </TableCell>
                  <TableCell className="text-xs">
                    {batch.accountName ??
                      t("accountFallback", { id: batch.accountId })}
                  </TableCell>
                  <TableCell className="text-xs">{batch.rowCount}</TableCell>
                  <TableCell className="text-xs">{batch.savedCount}</TableCell>
                  <TableCell className="text-xs">
                    {batch.skippedCount}
                  </TableCell>
                  <TableCell className="text-xs">{batch.failedCount}</TableCell>
                  <TableCell className="text-xs">
                    {undone ? (
                      <span className="rounded-full border bg-muted/40 px-1.5 py-0.5 text-muted-foreground">
                        {t("status.undone")}
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-400">
                        {t("status.active")}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="cursor-pointer gap-x-1"
                      disabled={undone || batch.savedCount === 0}
                      onClick={() => setSelected(batch)}
                    >
                      <Undo2 size={14} />
                      {t("undo")}
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialogDestructive
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
        title={t("dialog.title")}
        description={description}
        cancelLabel={t("dialog.cancel")}
        actionLabel={t("dialog.action")}
        actionLoadingLabel={t("dialog.actionLoading")}
        onAction={handleUndo}
      />
    </>
  )
}
