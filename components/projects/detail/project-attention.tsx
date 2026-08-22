import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Section, Panel, RowList } from "@/components/ui/section"
import type { AttentionRow } from "@/lib/projects-data"

export function ProjectAttention({ rows }: { rows: AttentionRow[] }) {
  if (rows.length === 0) return null

  return (
    <Section title="Требует внимания" meta={String(rows.length)}>
      <Panel className="py-1">
        <RowList>
          {rows.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                className="group flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors outline-none hover:bg-elevated/70 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset"
              >
                <span
                  aria-hidden
                  className={cn(
                    "mt-1.5 h-6 w-[2px] shrink-0 self-start rounded-full",
                    row.overdue ? "bg-danger/80" : "bg-brand/60",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.8125rem] leading-snug font-medium text-foreground">
                    {row.title}
                  </span>
                  <span className={cn("mt-0.5 block truncate text-xs", row.overdue ? "text-danger" : "text-subtle")}>
                    {row.detail}
                  </span>
                </span>
                <ChevronRight className="size-3.5 shrink-0 text-subtle/0 transition-colors group-hover:text-subtle" />
              </button>
            </li>
          ))}
        </RowList>
      </Panel>
    </Section>
  )
}
