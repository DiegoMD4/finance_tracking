"use client"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useFilterParams } from "./use-filter-params"

export interface FilterOption {
  value: string
  label: string
  disabled?: boolean
}

interface FilterSelectProps {
  /** Nombre del parámetro en la URL. */
  param: string
  label: string
  /**
   * Etiqueta de la opción "sin filtro". Si se omite no se ofrece "todos":
   * el filtro siempre tiene un valor (p. ej. el orden del listado).
   */
  allLabel?: string
  options: FilterOption[]
  /** Valor actual; al faltar se muestra `allLabel`. */
  value?: string
  className?: string
}

/** Radix no admite `value=""`, así que la ausencia de filtro usa este valor. */
const ALL = "__all__"

export function FilterSelect({
  param,
  label,
  allLabel,
  options,
  value,
  className,
}: FilterSelectProps) {
  const { setParams } = useFilterParams()

  const handleChange = (next: string) => {
    setParams({ [param]: allLabel && next === ALL ? undefined : next })
  }

  return (
    <Select
      value={value ?? (allLabel ? ALL : options[0]?.value)}
      onValueChange={handleChange}
    >
      <SelectTrigger
        aria-label={label}
        className={cn("h-11 w-full md:h-8 md:w-auto", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        <SelectGroup>
          {allLabel ? <SelectItem value={ALL}>{allLabel}</SelectItem> : null}
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
