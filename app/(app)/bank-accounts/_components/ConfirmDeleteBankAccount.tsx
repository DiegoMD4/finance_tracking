"use client"

import { AlertDialogDestructive } from "@/components/ui/alert-dialog-destructive"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { deleteBankAccount } from "../../../../server/bank-accounts/actions"

interface ConfirmDeleteBankAccountProps {
  bankAccountId: number
  bankAccountName: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ConfirmDeleteBankAccount({
  bankAccountId,
  bankAccountName,
  open,
  onOpenChange,
}: ConfirmDeleteBankAccountProps) {
  const t = useTranslations("BankAccounts.delete")
  const tRoot = useTranslations()
  const router = useRouter()

  const handleDelete = async () => {
    try {
      const res = await deleteBankAccount(bankAccountId)

      if (res?.success) {
        const message = res.messageKey ? tRoot(res.messageKey) : res.message
        toast.success(message)
        router.push("/bank-accounts")
      } else {
        const message = res?.messageKey ? tRoot(res.messageKey) : res?.message
        toast.error(message || t("error"))
      }
    } catch (error) {
      console.error(error)
      toast.error(t("error"))
    }
  }

  const itemName = bankAccountName ?? t("defaultName")

  return (
    <AlertDialogDestructive
      open={open}
      onOpenChange={onOpenChange}
      title={t("title", { name: itemName })}
      description={t("description")}
      cancelLabel={t("cancel")}
      actionLabel={t("delete")}
      actionLoadingLabel={t("deleting")}
      onAction={handleDelete}
    />
  )
}
