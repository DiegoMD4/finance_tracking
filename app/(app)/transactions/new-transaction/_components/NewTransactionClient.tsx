"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import FormTransaction from "../../_components/FormTransaction"
import { UploadBulkTransactionForm } from "../../_components/UploadBulkTransactionForm"
import type { BankAccounts } from "@/types/bank-accounts.types"
import type { Category } from "@/types/categories.types"
import { useTranslations } from "next-intl"

interface NewTransactionClientProps {
  bankAccounts: BankAccounts[]
  categories: Category[]
  defaultCurrency: string
}

export function NewTransactionClient({
  bankAccounts,
  categories,
  defaultCurrency,
}: NewTransactionClientProps) {
  const t = useTranslations("Transactions.new")
  const [activeTab, setActiveTab] = useState<"individual" | "bulk">(
    "individual"
  )

  return (
    <div className="w-full">
      <div className="mb-6 flex w-full flex-col gap-2 sm:flex-row">
        <Button
          variant={activeTab === "individual" ? "default" : "outline"}
          onClick={() => setActiveTab("individual")}
          className="w-full cursor-pointer sm:w-auto"
        >
          {t("individual")}
        </Button>
        <Button
          variant={activeTab === "bulk" ? "default" : "outline"}
          onClick={() => setActiveTab("bulk")}
          className="w-full cursor-pointer sm:w-auto"
        >
          {t("bulk")}
        </Button>
      </div>

      {activeTab === "individual" && (
        <div className="mt-4">
          <FormTransaction
            bankAccounts={bankAccounts}
            categories={categories}
          />
        </div>
      )}

      {activeTab === "bulk" && (
        <div className="mt-4">
          <UploadBulkTransactionForm
            bankAccounts={bankAccounts}
            categories={categories}
            defaultCurrency={defaultCurrency}
          />
        </div>
      )}
    </div>
  )
}
