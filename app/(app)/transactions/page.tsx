import { Button } from "@/components/ui/button"
import { History, Plus } from "lucide-react"
import { TransactionsTable } from "./_components/TransactionsTable"
import Link from "next/link"
import TransactionsCard from "./_components/TransactionsCard"
import { getTransactionsPaginated } from "../../../server/transactions/queries"
import PaginationTable from "@/components/pagination"
import { getTranslations } from "next-intl/server"
export const revalidate = 60

interface TransactionPageProps {
  searchParams: Promise<{ page?: string; pageSize?: string }>
}

export default async function TransactionsPage({
  searchParams,
}: TransactionPageProps) {
  const t = await getTranslations("Transactions")
  const { page, pageSize } = await searchParams

  const parsedPage = !page || isNaN(Number(page)) ? 1 : Number(page)
  const parsedPageSize =
    !pageSize || isNaN(Number(pageSize)) ? 5 : Number(pageSize)

  const transactions = await getTransactionsPaginated(
    parsedPage,
    parsedPageSize
  )

  const { items, hasMore } = transactions.ok
    ? transactions.data
    : { items: [], hasMore: true }

  return (
    <section>
      <header className="flex flex-row justify-between">
        <h1>{t("title")}</h1>
        <div className="flex flex-row gap-2">
          <Button asChild variant="outline">
            <Link href="/transactions/imports" className="gap-x-2">
              <History size={16} />
              {t("importHistory")}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/transactions/new-transaction" className="gap-x-2">
              <Plus size={16} />
              {t("newTransaction")}
            </Link>
          </Button>
        </div>
      </header>
      <div className="mt-8">
        <div className="block md:hidden">
          <TransactionsCard data={items} />
        </div>

        <div className="hidden md:block">
          <TransactionsTable data={items} />
        </div>

        <div className="mt-4">
          <PaginationTable
            page={parsedPage}
            pageSize={parsedPageSize}
            hasMore={hasMore}
            route="/transactions"
          />
        </div>
      </div>
    </section>
  )
}
