import { z } from "zod"

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: "Validation.auth.nameRequired" })
      .max(255, { error: "Validation.auth.nameTooLong" }),
    email: z
      /*  .email() */
      /*  .trim()
      .min(1, { error: "An email is required" })
      .max(255, { error: "The email is too long" }) */
      .email({ error: "Validation.auth.emailInvalid" }),
    password: z
      .string()
      .min(8, { error: "Validation.auth.passwordMin" })
      .max(255, { error: "Validation.auth.passwordTooLong" }),
    confirmPassword: z
      .string()
      .min(1, { error: "Validation.auth.confirmPasswordRequired" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Validation.auth.passwordsDoNotMatch",
    path: ["confirmPassword"],
  })

export type SignUpFields = z.infer<typeof signUpSchema>

export const signInSchema = z.object({
  email: z.email({ error: "Validation.auth.emailInvalid" }),
  password: z
    .string()
    .trim()
    .min(1, { error: "Validation.auth.passwordRequired" }),
})

export type SignInFields = z.infer<typeof signInSchema>
