"use client"

import { usePathname, useRouter } from "next/navigation"
import { useCallback, useTransition } from "react"

export type FilterUpdate = Record<string, string | number | undefined | null>

/**
 * Escribe filtros en la URL (`?q=…&type=…`) y deja que el servidor vuelva a
 * resolver la página. Cualquier cambio vuelve a la primera página: un filtro
 * nuevo casi nunca conserva el offset anterior.
 *
 * La base de la query se lee de `window.location` en el momento del cambio (no
 * de `useSearchParams`) para que dos campos confirmados seguidos no descarten
 * el primero mientras la navegación anterior sigue en vuelo.
 */
export function useFilterParams() {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  const setParams = useCallback(
    (
      updates: FilterUpdate,
      { resetPage = true }: { resetPage?: boolean } = {}
    ) => {
      const params = new URLSearchParams(window.location.search)

      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === null || value === "") {
          params.delete(key)
        } else {
          params.set(key, String(value))
        }
      }

      if (resetPage) params.delete("page")

      const query = params.toString()
      const href = query ? `${pathname}?${query}` : pathname

      startTransition(() => router.replace(href, { scroll: false }))
    },
    [pathname, router]
  )

  return { setParams, isPending }
}
