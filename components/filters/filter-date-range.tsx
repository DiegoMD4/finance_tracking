"use client"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { parseISODate } from "@/lib/filters/params"
import { cn, formatDate } from "@/lib/utils"
import { enUS, es } from "date-fns/locale"
import { CalendarDays, X } from "lucide-react"
import { useLocale } from "next-intl"
import { useState } from "react"
import type { DateRange } from "react-day-picker"
import { useFilterParams } from "./use-filter-params"

interface FilterDateRangeProps {
  /** Extremos inclusivos en `YYYY-MM-DD`. */
  from?: string
  to?: string
  label: string
  anyLabel: string
  clearLabel: string
  className?: string
}

/** Convierte `YYYY-MM-DD` a una fecha local (el calendario no usa UTC). */
function toLocalDate(value?: string): Date | undefined {
  const iso = parseISODate(value)
  if (!iso) return undefined

  const [year, month, day] = iso.split("-").map(Number)

  return new Date(year, month - 1, day)
}

function toISODate(value?: Date): string | undefined {
  if (!value) return undefined

  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, "0")
  const day = String(value.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function FilterDateRange({
  from,
  to,
  label,
  anyLabel,
  clearLabel,
  className,
}: FilterDateRangeProps) {
  const { setParams } = useFilterParams()
  const locale = useLocale()
  const dateFnsLocale = locale === "es" ? es : enUS
  const [open, setOpen] = useState(false)

  const fromDate = toLocalDate(from)
  const toDate = toLocalDate(to)
  const hasRange = Boolean(fromDate || toDate)

  const display = hasRange
    ? [from, to]
        .filter((value): value is string => Boolean(value))
        .map((value) => formatDate(value, locale))
        .join(" – ")
    : anyLabel

  const handleSelect = (range: DateRange | undefined) => {
    setParams({
      from: toISODate(range?.from),
      to: toISODate(range?.to),
    })
  }

  const handleClear = () => {
    setParams({ from: undefined, to: undefined })
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-11 w-full justify-start gap-2 font-normal md:h-8 md:w-auto",
            !hasRange && "text-muted-foreground",
            className
          )}
        >
          <CalendarDays aria-hidden className="size-4 shrink-0" />
          <span className="sr-only">{label}</span>
          <span className="truncate">{display}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          selected={{ from: fromDate, to: toDate }}
          defaultMonth={fromDate ?? toDate ?? new Date()}
          captionLayout="dropdown"
          locale={dateFnsLocale}
          onSelect={handleSelect}
        />
        {hasRange ? (
          <div className="border-t p-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={handleClear}
            >
              <X aria-hidden className="size-3.5" />
              {clearLabel}
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
