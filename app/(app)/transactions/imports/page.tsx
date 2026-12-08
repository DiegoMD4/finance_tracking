import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import { getRecentImportBatches } from "@/server/transactions/queries"
import { ImportBatchesList } from "./_components/ImportBatchesList"

export const dynamic = "force-dynamic"

export default async function ImportHistoryPage() {
  const t = await getTranslations("Transactions.imports")
  const result = await getRecentImportBatches(20)
  const batches = result.ok ? result.data : []

  return (
    <section>
      <header className="flex flex-row items-center justify-between gap-4">
        <h1>{t("title")}</h1>
        <Button asChild variant="outline">
          <Link href="/transactions" className="gap-x-2">
            <ArrowLeft size={16} />
            {t("back")}
          </Link>
        </Button>
      </header>

      <p className="mt-2 text-sm text-muted-foreground">{t("description")}</p>

      {!result.ok && (
        <p className="mt-4 text-sm text-destructive">{result.error.message}</p>
      )}

      <div className="mt-8">
        <ImportBatchesList batches={batches} />
      </div>
    </section>
  )
}
