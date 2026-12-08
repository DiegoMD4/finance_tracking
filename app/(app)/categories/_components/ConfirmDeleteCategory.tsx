"use client"

import { AlertDialogDestructive } from "@/components/ui/alert-dialog-destructive"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { deleteCategory } from "@/server/categories/actions"

interface ConfirmDeleteCategoryProps {
  categoryId: number
  categoryName: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ConfirmDeleteCategory({
  categoryId,
  categoryName,
  open,
  onOpenChange,
}: ConfirmDeleteCategoryProps) {
  const t = useTranslations("Categories.delete")
  const tRoot = useTranslations()
  const router = useRouter()

  const handleDelete = async () => {
    try {
      const res = await deleteCategory(categoryId)

      if (res?.success) {
        const message = res.messageKey ? tRoot(res.messageKey) : res.message
        toast.success(message)
        router.push("/categories")
      } else {
        const message = res?.messageKey ? tRoot(res.messageKey) : res?.message
        toast.error(message || t("error"))
      }
    } catch (error) {
      console.error(error)
      toast.error(t("error"))
    }
  }

  const itemName = categoryName ?? t("defaultName")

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
