"use client"

import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Fragment } from "react"
import Link from "next/link"

export function DynamicBreadcrumb() {
  const pathname = usePathname()
  const tNav = useTranslations("Nav")
  const tBreadcrumb = useTranslations("Breadcrumb")

  const segments = pathname.split("/").filter((item) => item !== "")

  const segmentTitles: Record<string, string> = {
    dashboard: tNav("dashboard"),
    "bank-accounts": tNav("bankAccounts"),
    transactions: tNav("transactions"),
    categories: tNav("categories"),
    settings: tNav("settings"),
    "new-account": tBreadcrumb("newAccount"),
    "new-transaction": tBreadcrumb("newTransaction"),
    "transaction-detail": tBreadcrumb("transactionDetail"),
    imports: tBreadcrumb("imports"),
    "new-category": tBreadcrumb("newCategory"),
    "category-detail": tBreadcrumb("categoryDetail"),
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {/* Link a Home opcional */}
        <BreadcrumbItem className="hidden md:block">
          <BreadcrumbLink asChild>
            <Link href="/">{tNav("home")}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        {segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join("/")}`
          const isLast = index === segments.length - 1

          const title =
            segmentTitles[segment] ??
            decodeURIComponent(
              segment.charAt(0).toUpperCase() +
                segment.slice(1).replace(/-/g, " ")
            )

          return (
            <Fragment key={href}>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={href} className="hidden md:block">
                    {title}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
