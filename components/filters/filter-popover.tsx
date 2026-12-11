"use client"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { SlidersHorizontal } from "lucide-react"
import type { ReactNode } from "react"

interface FilterPopoverProps {
  label: string
  /** Cantidad de filtros activos que viven dentro del panel. */
  activeCount?: number
  align?: "start" | "center" | "end"
  children: ReactNode
  className?: string
}

/** Panel de filtros secundarios: se mantiene abierto mientras se ajustan. */
export function FilterPopover({
  label,
  activeCount = 0,
  align = "start",
  children,
  className,
}: FilterPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("h-11 gap-2 md:h-8", className)}
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          <span>{label}</span>
          {activeCount > 0 ? (
            <span className="inline-flex h-4 min-w-4 items-center justify-center bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={align} className="flex flex-col gap-3">
        {children}
      </PopoverContent>
    </Popover>
  )
}
