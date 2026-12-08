import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TableCategories } from "./_components/TableCategories"
import Link from "next/link"
import CardCategories from "./_components/CardCategories"
import { getCategories } from "@/server/categories/queries"
import { getTranslations } from "next-intl/server"
export const dynamic = "force-dynamic"

export default async function CategoriesPage() {
  const t = await getTranslations("Categories")
  const [categories] = await Promise.all([getCategories()])

  const items = categories.ok ? categories.data : []

  return (
    <section>
      <header className={"flex flex-row justify-between"}>
        <h1>{t("title")}</h1>
        <Button asChild>
          <Link href="/categories/new-category" className="gap-x-2">
            <Plus size={16} />
            {t("new")}
          </Link>
        </Button>
      </header>
      <div className="mt-8">
        <div className="block md:hidden">
          <CardCategories data={items} />
        </div>

        <div className="hidden md:block">
          <TableCategories data={items} />
        </div>
      </div>
    </section>
  )
}
