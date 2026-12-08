"use client"

import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"

import { useActionState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { useTranslations } from "next-intl"

import { createUser } from "@/server/users/actions"

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const t = useTranslations("Auth.signup")
  const tTerms = useTranslations("Auth.terms")
  const tRoot = useTranslations()
  const [state, formAction, isPending] = useActionState(createUser, null)

  // Evita repetir el toast si un re-render cambia la identidad del traductor.
  const lastHandledState = useRef<typeof state>(null)

  useEffect(() => {
    if (!state || state === lastHandledState.current) return

    lastHandledState.current = state

    const message = state.messageKey ? tRoot(state.messageKey) : state.message

    if (state.success) {
      toast.success(message)
      router.push("/")
    } else {
      toast.error(message)
    }
  }, [state, router, tRoot])

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">{t("name")}</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder={t("namePlaceholder")}
                  autoComplete="name"
                  defaultValue={state?.fields?.name}
                  aria-invalid={!!state?.error?.name}
                />
                <FieldError>
                  {state?.error?.name ? tRoot(state.error.name) : null}
                </FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={t("emailPlaceholder")}
                  autoComplete="email"
                  defaultValue={state?.fields?.email}
                  aria-invalid={!!state?.error?.email}
                />
                <FieldError>
                  {state?.error?.email ? tRoot(state.error.email) : null}
                </FieldError>
              </Field>
              <Field>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
                    <PasswordInput
                      id="password"
                      name="password"
                      autoComplete="new-password"
                      aria-invalid={!!state?.error?.password}
                    />
                    <FieldError>
                      {state?.error?.password
                        ? tRoot(state.error.password)
                        : null}
                    </FieldError>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirmPassword">
                      {t("confirmPassword")}
                    </FieldLabel>
                    <PasswordInput
                      id="confirmPassword"
                      name="confirmPassword"
                      autoComplete="new-password"
                      aria-invalid={!!state?.error?.confirmPassword}
                    />
                    <FieldError>
                      {state?.error?.confirmPassword
                        ? tRoot(state.error.confirmPassword)
                        : null}
                    </FieldError>
                  </Field>
                </div>
                <FieldDescription>{t("passwordHint")}</FieldDescription>
              </Field>
              <Field>
                <Button
                  type="submit"
                  className="cursor-pointer"
                  disabled={isPending}
                >
                  {isPending ? t("submitting") : t("submit")}
                </Button>

                <FieldDescription className="text-center">
                  {t("haveAccount")} <Link href="/">{t("signin")}</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        {tTerms("prefix")} <a href="#">{tTerms("termsOfService")}</a>{" "}
        {tTerms("and")} <a href="#">{tTerms("privacyPolicy")}</a>.
      </FieldDescription>
    </div>
  )
}
