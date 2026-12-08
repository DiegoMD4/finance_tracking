"use client"

import { LoginForm } from "@/app/(auth)/_components/login-form"
import { GalleryVerticalEndIcon } from "lucide-react"
import { useTranslations } from "next-intl"

export default function LoginPage() {
  const t = useTranslations("Common")

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <a href="#" className="flex items-center gap-2 self-center font-medium">
          <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GalleryVerticalEndIcon className="size-4" />
          </div>
          {t("appName")}
        </a>
        <LoginForm />
      </div>
    </div>
  )
}
