import { z } from "zod"
import { CATEGORY_ICON_KEYS } from "@/lib/category-icons"

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Validation.categories.nameRequired" })
    .max(255, { error: "Validation.categories.nameTooLong" }),
  icon: z.enum(CATEGORY_ICON_KEYS, {
    error: () => ({ message: "Validation.categories.iconInvalid" }),
  }),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, {
      error: "Validation.categories.colorInvalid",
    }),
})
