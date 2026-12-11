import { SearchX } from "lucide-react"
import type { ReactNode } from "react"

interface FilterEmptyStateProps {
  title: string
  description: string
  /** Icono opcional; por defecto, una lupa tachada. */
  icon?: ReactNode
  /** Acción de salida (normalmente limpiar los filtros). */
  children?: ReactNode
}

/**
 * Estado vacío propio del listado filtrado: explica por qué no hay filas y
 * ofrece una salida, en lugar del mensaje genérico de "sin registros".
 */
export function FilterEmptyState({
  title,
  description,
  icon,
  children,
}: FilterEmptyStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 border border-dashed px-6 py-12 text-center"
    >
      <span
        aria-hidden
        className="flex size-11 items-center justify-center bg-muted text-muted-foreground"
      >
        {icon ?? <SearchX className="size-4" />}
      </span>
      <div className="space-y-1">
        <p className="font-heading text-sm font-semibold">{title}</p>
        <p className="mx-auto max-w-sm text-xs/relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </div>
  )
}
