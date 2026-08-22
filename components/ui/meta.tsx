import { cn } from "@/lib/utils"
import { type Priority, priorityLabel } from "@/lib/mock-data"

export function ProjectTag({ name, className }: { name: string; className?: string }) {
  return <span className={cn("truncate text-xs font-medium text-muted-foreground", className)}>{name}</span>
}

export function Dot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("size-1 shrink-0 rounded-full bg-subtle", className)} />
}

const toneStyles = {
  neutral: "text-subtle",
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  /** Reserved for overdue, failed and urgent states only. */
  danger: "text-danger",
} as const

/**
 * A quiet inline label. Filled chips are reserved for genuinely urgent states,
 * so by default this is just typographic.
 */
export function Tag({
  tone = "neutral",
  icon,
  filled,
  children,
  className,
}: {
  tone?: keyof typeof toneStyles
  icon?: React.ReactNode
  filled?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-[0.6875rem] leading-4 font-medium whitespace-nowrap",
        toneStyles[tone],
        filled && "rounded px-1.5 py-0.5",
        filled && tone === "danger" && "bg-danger/12",
        filled && tone === "brand" && "bg-brand-muted",
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}

/**
 * Priority reads as a small shape plus text, so it never competes with the
 * task title. Only overdue work earns red — high priority stays neutral.
 */
export function PriorityTag({ priority }: { priority: Priority }) {
  if (priority === "low") return null

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem] leading-4 whitespace-nowrap",
        priority === "high" ? "font-medium text-muted-foreground" : "text-subtle",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "shrink-0",
          priority === "high" ? "h-2.5 w-[3px] rounded-full bg-warning/70" : "size-1.5 rounded-full bg-subtle/70",
        )}
      />
      {priorityLabel[priority]}
    </span>
  )
}
