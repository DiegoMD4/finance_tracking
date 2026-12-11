"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { FilterX } from "lucide-react"
import type { ComponentProps } from "react"
import { useFilterParams } from "./use-filter-params"

interface ClearFiltersButtonProps {
  label: string
  /** Parámetros de la URL que se eliminan (la paginación se conserva). */
  params: readonly string[]
  variant?: ComponentProps<typeof Button>["variant"]
  size?: ComponentProps<typeof Button>["size"]
  className?: string
}

/** Devuelve el listado a su vista inicial: borra los filtros y la página. */
export function ClearFiltersButton({
  label,
  params,
  variant = "ghost",
  size,
  className,
}: ClearFiltersButtonProps) {
  const { setParams } = useFilterParams()

  const handleClear = () => {
    setParams(Object.fromEntries(params.map((param) => [param, undefined])))
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleClear}
      className={cn("h-11 gap-2 md:h-8", className)}
    >
      <FilterX aria-hidden className="size-3.5" />
      {label}
    </Button>
  )
}
