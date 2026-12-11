"use client"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Search, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useFilterParams } from "./use-filter-params"

interface FilterSearchProps {
  label: string
  placeholder: string
  clearLabel: string
  /** Nombre del parámetro en la URL. */
  param?: string
  /** Valor actual (lo entrega el servidor ya parseado). */
  value?: string
  /** Espera antes de escribir en la URL. */
  delay?: number
  className?: string
}

export function FilterSearch({
  label,
  placeholder,
  clearLabel,
  param = "q",
  value: initial,
  delay = 300,
  className,
}: FilterSearchProps) {
  const { setParams } = useFilterParams()
  const [value, setValue] = useState(initial ?? "")
  const [syncedValue, setSyncedValue] = useState(initial ?? "")
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Ajuste de estado en render: si la URL cambió por fuera del input
  // (atrás/adelante, limpiar filtros) se refleja acá, salvo que el usuario
  // esté escribiendo.
  if ((initial ?? "") !== syncedValue) {
    setSyncedValue(initial ?? "")

    if (!isFocused) {
      setValue(initial ?? "")
    }
  }

  useEffect(() => {
    const next = value.trim()

    // Sin cambios reales (o recién sincronizado desde el servidor) no se
    // reescribe la URL ni se reinicia el debounce.
    if (next === (initial ?? "")) return

    const timer = setTimeout(() => {
      setParams({ [param]: next })
    }, delay)

    return () => clearTimeout(timer)
  }, [value, initial, delay, param, setParams])

  const handleClear = () => {
    setValue("")
    setParams({ [param]: undefined })
    inputRef.current?.focus()
  }

  return (
    <div className={cn("relative w-full", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        aria-label={label}
        className="h-11 pr-9 pl-8 md:h-8 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value.length > 0 ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label={clearLabel}
          className="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 items-center justify-center text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring/50"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  )
}
