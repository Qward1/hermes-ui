import { cn } from "@/lib/utils"
import { type ProjectStatus as Status, projectStatusLabel } from "@/lib/projects-data"

/** Small text plus a subtle indicator. Status never becomes a coloured chip. */
export function ProjectStatus({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-[0.6875rem] leading-4 whitespace-nowrap",
        status === "active" ? "text-muted-foreground" : "text-subtle",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          status === "active" ? "bg-success/80" : "border border-subtle/70 bg-transparent",
        )}
      />
      {projectStatusLabel[status]}
    </span>
  )
}
