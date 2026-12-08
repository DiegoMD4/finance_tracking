"use client"

import { SignupForm } from "@/app/(auth)/_components/signup-form"
import { GalleryVerticalEndIcon } from "lucide-react"
import { useTranslations } from "next-intl"

export default function SignupPage() {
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
        <SignupForm />
      </div>
    </div>
  )
}
