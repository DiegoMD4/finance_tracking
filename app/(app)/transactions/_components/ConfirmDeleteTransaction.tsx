"use client"

import { AlertDialogDestructive } from "@/components/ui/alert-dialog-destructive"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { deleteTransaction } from "@/server/transactions/actions"

interface ConfirmDeleteTransactionProps {
  transactionId: number
  transactionDescription: string | null | undefined
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ConfirmDeleteTransaction({
  transactionId,
  transactionDescription,
  open,
  onOpenChange,
}: ConfirmDeleteTransactionProps) {
  const t = useTranslations("Transactions.delete")
  const tRoot = useTranslations()
  const router = useRouter()

  const itemName = transactionDescription ?? t("defaultName")

  const handleDelete = async () => {
    try {
      const response = await deleteTransaction(transactionId)
      const message = response.messageKey
        ? tRoot(response.messageKey)
        : response.message

      if (response.success) {
        toast.success(message)
        router.push("/transactions")
      } else {
        toast.error(message || tRoot("ServerMessages.errors.unexpected"))
      }
    } catch (error) {
      console.error(error)
      toast.error(t("error"))
    }
  }

  return (
    <AlertDialogDestructive
      open={open}
      onOpenChange={onOpenChange}
      title={t("title", { name: itemName })}
      description={t("description")}
      cancelLabel={t("cancel")}
      actionLabel={t("delete")}
      onAction={handleDelete}
    />
  )
}
