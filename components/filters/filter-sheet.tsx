"use client"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { SlidersHorizontal } from "lucide-react"
import type { ReactNode } from "react"

interface FilterSheetProps {
  label: string
  /** Cantidad de filtros activos; se muestra como badge en el botón. */
  activeCount?: number
  title: string
  description?: string
  footerLabel: string
  /** Acción secundaria del pie (p. ej. limpiar filtros), sobre el botón principal. */
  secondaryAction?: ReactNode
  children: ReactNode
  className?: string
}

/** En móvil los filtros viven en una hoja inferior, no en una fila apretada. */
export function FilterSheet({
  label,
  activeCount = 0,
  title,
  description,
  footerLabel,
  secondaryAction,
  children,
  className,
}: FilterSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className={cn("h-11 gap-2", className)}>
          <SlidersHorizontal aria-hidden className="size-4" />
          <span>{label}</span>
          {activeCount > 0 ? (
            <span className="inline-flex h-4 min-w-4 items-center justify-center bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh]"
      >
        <SheetHeader className="border-b">
          <SheetTitle>{title}</SheetTitle>
          {description ? (
            <SheetDescription>{description}</SheetDescription>
          ) : null}
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
          {children}
        </div>
        <SheetFooter className="border-t">
          {secondaryAction}
          <SheetClose asChild>
            <Button className="h-11 w-full">{footerLabel}</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
