"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"
import { useId, useState, type KeyboardEvent } from "react"
import { useFilterParams } from "./use-filter-params"

interface FilterAmountRangeProps {
  min?: number
  max?: number
  label: string
  minLabel: string
  maxLabel: string
  clearLabel: string
}

/** Monto no negativo con dos decimales; cualquier otra entrada limpia el filtro. */
function parseAmount(value: string): number | undefined {
  if (value.trim() === "") return undefined

  const parsed = Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) return undefined

  return Math.round(parsed * 100) / 100
}

function toInputValue(value?: number) {
  return value === undefined ? "" : String(value)
}

export function FilterAmountRange({
  min,
  max,
  label,
  minLabel,
  maxLabel,
  clearLabel,
}: FilterAmountRangeProps) {
  const { setParams } = useFilterParams()
  const id = useId()
  const minId = `${id}-min`
  const maxId = `${id}-max`
  const [minValue, setMinValue] = useState(toInputValue(min))
  const [maxValue, setMaxValue] = useState(toInputValue(max))
  const [syncedMin, setSyncedMin] = useState(min)
  const [syncedMax, setSyncedMax] = useState(max)
  const [focused, setFocused] = useState<"min" | "max" | null>(null)

  // Ajuste de estado en render para reflejar valores externos
  // (atrás/adelante, limpiar filtros) sin pisar el campo que se está editando.
  if (min !== syncedMin) {
    setSyncedMin(min)

    if (focused !== "min") {
      setMinValue(toInputValue(min))
    }
  }

  if (max !== syncedMax) {
    setSyncedMax(max)

    if (focused !== "max") {
      setMaxValue(toInputValue(max))
    }
  }

  const commit = () => {
    let nextMin = parseAmount(minValue)
    let nextMax = parseAmount(maxValue)

    if (nextMin !== undefined && nextMax !== undefined && nextMin > nextMax) {
      ;[nextMin, nextMax] = [nextMax, nextMin]
    }

    setMinValue(toInputValue(nextMin))
    setMaxValue(toInputValue(nextMax))
    setParams({ min: nextMin, max: nextMax })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault()
      event.currentTarget.blur()
    }
  }

  const handleClear = () => {
    setMinValue("")
    setMaxValue("")
    setParams({ min: undefined, max: undefined })
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-xs font-medium">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <Field>
          <FieldLabel htmlFor={minId}>{minLabel}</FieldLabel>
          <Input
            id={minId}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={minValue}
            onChange={(event) => setMinValue(event.target.value)}
            onFocus={() => setFocused("min")}
            onBlur={() => {
              setFocused(null)
              commit()
            }}
            onKeyDown={handleKeyDown}
            className="h-11 md:h-8"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={maxId}>{maxLabel}</FieldLabel>
          <Input
            id={maxId}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={maxValue}
            onChange={(event) => setMaxValue(event.target.value)}
            onFocus={() => setFocused("max")}
            onBlur={() => {
              setFocused(null)
              commit()
            }}
            onKeyDown={handleKeyDown}
            className="h-11 md:h-8"
          />
        </Field>
      </div>
      {minValue !== "" || maxValue !== "" ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit justify-start gap-2"
          onClick={handleClear}
        >
          <X aria-hidden className="size-3.5" />
          {clearLabel}
        </Button>
      ) : null}
    </fieldset>
  )
}
