"use client"
import React from "react"
import { MoreHorizontalIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DEFAULT_CATEGORY_NAME } from "@/lib/categories"
import { Category } from "@/types/categories.types"
import { useTransition } from "react"
import { useTranslations } from "next-intl"

import { useRouter } from "next/navigation"
import ConfirmDeleteCategory from "./ConfirmDeleteCategory"

interface ActionsCategoryTableProps {
  category: Category
  variant?: "menu" | "buttons"
}

export default function ActionsCategoryTable({
  category,
  variant = "menu",
}: ActionsCategoryTableProps) {
  const t = useTranslations("Categories.actions")
  const [isPending] = useTransition()
  const router = useRouter()
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const isDefaultCategory = category.name === DEFAULT_CATEGORY_NAME

  const handleOpenDeleteDialog = () => {
    setDeleteDialogOpen(true)
  }

  const handleEdit = () => {
    router.push(`/categories/category-detail?id=${category.categoryId}`)
  }

  if (variant === "buttons") {
    return (
      <>
        <ConfirmDeleteCategory
          categoryId={category.categoryId}
          categoryName={category.name}
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            setDeleteDialogOpen(open)
            return open
          }}
        />
        <div className="flex w-full flex-row justify-end gap-3 pt-2">
          <Button size="xs" variant="outline" onClick={handleEdit}>
            {t("edit")}
          </Button>
          <Button
            size="xs"
            variant="destructive"
            onClick={(e) => {
              e.preventDefault()
              handleOpenDeleteDialog()
            }}
            disabled={isPending || isDefaultCategory}
          >
            {isPending
              ? t("deleting")
              : isDefaultCategory
                ? t("defaultCategory")
                : t("delete")}
          </Button>
        </div>
      </>
    )
  }

  return (
    <>
      <ConfirmDeleteCategory
        categoryId={category.categoryId}
        categoryName={category.name}
        open={deleteDialogOpen}
        onOpenChange={(open) => setDeleteDialogOpen(open)}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontalIcon />
            <span className="sr-only">{t("openMenu")}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleEdit}>{t("edit")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={(e) => {
              e.preventDefault()
              handleOpenDeleteDialog()
            }}
            disabled={isPending || isDefaultCategory}
          >
            {isPending
              ? t("deleting")
              : isDefaultCategory
                ? t("defaultCategory")
                : t("delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
