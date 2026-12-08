"use client"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORY_ICONS } from "@/lib/category-icons"
import { createCategory, updateCategory } from "@/server/categories/actions"
import { Category, CategoriesActionState } from "@/types/categories.types"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { useTranslations } from "next-intl"

interface FormCategoryProps {
  category?: Category
  formType?: "NEW" | "EDIT"
}

const DEFAULT_COLOR = "#64748b"

export default function FormCategory({
  category,
  formType = "NEW",
}: FormCategoryProps) {
  const t = useTranslations("Categories.form")
  const tIcons = useTranslations("CategoryIcons")
  const tRoot = useTranslations()
  const router = useRouter()

  const [color, setColor] = useState<string>(
    () => category?.color ?? DEFAULT_COLOR
  )

  const formDispatcher = async (
    prevState: CategoriesActionState,
    formData: FormData
  ) => {
    if (formType === "EDIT") {
      return updateCategory(prevState, formData)
    }

    return createCategory(prevState, formData)
  }

  const [state, formAction, isPending] = useActionState(formDispatcher, null)

  // Evita repetir el toast si un refresh cambia la identidad del traductor.
  const lastHandledState = useRef<typeof state>(null)

  useEffect(() => {
    if (!state || state === lastHandledState.current) return

    lastHandledState.current = state

    const message = state.messageKey ? tRoot(state.messageKey) : state.message

    if (state.success) {
      toast.success(message)
      router.push("/categories")
      return
    }

    toast.error(message)
  }, [state, router, tRoot])

  const handleColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setColor(event.target.value)
  }

  return (
    <form
      className="flex flex-row justify-center"
      action={formAction}
      autoComplete="off"
    >
      {category?.categoryId && (
        <input type="hidden" name="id" value={category.categoryId} />
      )}
      <FieldGroup>
        <FieldSet>
          <FieldLegend>
            {formType === "EDIT" ? t("editTitle") : t("newTitle")}
          </FieldLegend>
          <FieldDescription>{t("description")}</FieldDescription>

          <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="checkout-name">{t("name")}</FieldLabel>
              <Input
                id="checkout-name"
                name="name"
                placeholder={t("namePlaceholder")}
                defaultValue={category?.name ?? state?.fields?.name}
                aria-invalid={!!state?.error?.name}
              />
              <FieldError>
                {state?.error?.name ? tRoot(state.error.name) : null}
              </FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="checkout-icon">{t("icon")}</FieldLabel>
              <Select
                name="icon"
                defaultValue={
                  category?.icon ?? state?.fields?.icon ?? undefined
                }
              >
                <SelectTrigger
                  id="checkout-icon"
                  aria-invalid={!!state?.error?.icon}
                >
                  <SelectValue placeholder={t("iconPlaceholder")} />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    {CATEGORY_ICONS.map((option) => (
                      <SelectItem key={option.key} value={option.key}>
                        <option.icon className="size-4" />
                        {tIcons(option.key)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError>
                {state?.error?.icon ? tRoot(state.error.icon) : null}
              </FieldError>
            </Field>

            <Field className="md:col-span-2">
              <FieldLabel htmlFor="checkout-color">{t("color")}</FieldLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={t("colorPickerLabel")}
                  value={color}
                  onChange={handleColorChange}
                  className="h-8 w-10 shrink-0 cursor-pointer rounded-none border border-input bg-transparent p-0.5"
                />
                <Input
                  id="checkout-color"
                  name="color"
                  placeholder={DEFAULT_COLOR}
                  value={color}
                  onChange={handleColorChange}
                  aria-invalid={!!state?.error?.color}
                />
              </div>
              <FieldDescription>
                {t("colorHint", { color: DEFAULT_COLOR })}
              </FieldDescription>
              <FieldError>
                {state?.error?.color ? tRoot(state.error.color) : null}
              </FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />
        <Field orientation="horizontal">
          <Button type="submit" className="cursor-pointer" disabled={isPending}>
            {isPending ? t("submitting") : t("submit")}
          </Button>

          <Button
            variant="secondary"
            type="button"
            className="cursor-pointer"
            asChild
            disabled={isPending}
          >
            <Link href="/categories" className="cursor-pointer">
              {t("cancel")}
            </Link>
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
