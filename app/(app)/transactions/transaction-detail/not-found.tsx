// app/(app)/transactions/transaction-detail/not-found.tsx
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getTranslations } from "next-intl/server"

export default async function TransactionNotFound() {
  const t = await getTranslations("Transactions.notFound")

  return (
    <div className="flex min-h-100 w-full flex-col items-center justify-center gap-y-4">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight">{t("title")}</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          {t("description")}
        </p>
      </div>
      <Button asChild variant="outline">
        <Link href="/transactions">{t("back")}</Link>
      </Button>
    </div>
  )
}
