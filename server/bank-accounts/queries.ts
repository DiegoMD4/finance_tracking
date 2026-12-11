import { db } from "@/db"
import { bankAccounts } from "@/db/schema/schema"
import { err, ok, type Paginated, type Result } from "@/types/result"
import { and, desc, eq, isNull, like, or, sql } from "drizzle-orm"
import { getSessionUserId } from "@/lib/jwt"
import { containsPattern, type ListQuery } from "@/lib/filters/params"
import type {
  BankAccountFilters,
  BankAccounts,
} from "@/types/bank-accounts.types"

export const getBankAccounts = async ({
  includeDeleted = false,
}: { includeDeleted?: boolean } = {}): Promise<Result<BankAccounts[]>> => {
  const userId = await getSessionUserId()
  if (!userId) {
    return err("unauthorized", "A valid session is required")
  }

  try {
    const conditions = [eq(bankAccounts.userId, userId)]
    if (!includeDeleted) {
      conditions.push(isNull(bankAccounts.deletedAt))
    }

    const res = await db
      .select()
      .from(bankAccounts)
      .where(and(...conditions))

    return ok(res)
  } catch (error) {
    console.error("❌ Error: ", error)

    return err("database", "Couldn't get your bank accounts try it later")
  }
}

export const getBankAccountsPaginated = async (
  query: Partial<ListQuery<BankAccountFilters>> & { includeDeleted?: boolean } = {}
): Promise<Result<Paginated<BankAccounts>>> => {
  const userId = await getSessionUserId()
  if (!userId) {
    return err("unauthorized", "A valid session is required")
  }

  const {
    filters = {},
    page: rawPage = 1,
    pageSize: rawPageSize = 5,
    includeDeleted = false,
  } = query

  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const pageSize =
    Number.isInteger(rawPageSize) && rawPageSize > 0 ? rawPageSize : 5

  try {
    const conditions = [eq(bankAccounts.userId, userId)]
    if (!includeDeleted) {
      conditions.push(isNull(bankAccounts.deletedAt))
    }

    if (filters.q) {
      const pattern = containsPattern(filters.q)
      conditions.push(
        or(
          like(bankAccounts.accountName, pattern),
          like(bankAccounts.bankName, pattern),
          like(bankAccounts.accountNumber, pattern),
          like(bankAccounts.accountEmail, pattern)
        )!
      )
    }

    const [countRow] = await db
      .select({ count: sql<number>`count(*)` })
      .from(bankAccounts)
      .where(and(...conditions))

    const total = Number(countRow?.count ?? 0)

    const items = await db
      .select()
      .from(bankAccounts)
      .where(and(...conditions))
      .orderBy(desc(bankAccounts.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize)

    return ok({ items, hasMore: page * pageSize < total, total })
  } catch (error) {
    console.error("❌ Error: ", error)

    return err("database", "Couldn't get your bank accounts try it later")
  }
}

export const getBankAccountById = async ({
  id,
}: {
  id: number
}): Promise<Result<BankAccounts>> => {
  const userId = await getSessionUserId()
  if (!userId) {
    return err("unauthorized", "A valid session is required")
  }

  try {
    const res = await db.query.bankAccounts.findFirst({
      where: (bankAccounts, { and, eq }) =>
        and(
          eq(bankAccounts.id, id),
          eq(bankAccounts.userId, userId),
          isNull(bankAccounts.deletedAt)
        ),
    })

    if (!res) {
      return err("not_found", "Bank account not found")
    }

    return ok(res)
  } catch (error) {
    console.error("❌ Error: ", error)

    return err("database", "Couldn't get your bank accounts try it later")
  }
}