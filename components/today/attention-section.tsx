import { ChevronRight } from "lucide-react"
import { Panel, RowList, Section } from "@/components/ui/section"
import { PriorityTag, ProjectTag, Tag } from "@/components/ui/meta"
import { attentionItems } from "@/lib/mock-data"

export function AttentionSection() {
  return (
    <Section title="Требует внимания" meta={String(attentionItems.length)}>
      <Panel className="py-1">
        <RowList>
          {attentionItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="group flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors outline-none hover:bg-elevated/70 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset sm:items-center"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm leading-snug font-medium text-foreground">{item.action}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">{item.reason}</span>

                  {/* Meta wraps under the copy on narrow screens; no separators to dangle. */}
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 sm:hidden">
                    <ProjectTag name={item.project} className="text-[0.6875rem]" />
                    {item.due ? (
                      <Tag tone={item.overdue ? "danger" : "neutral"} filled={item.overdue}>
                        {item.due}
                      </Tag>
                    ) : null}
                    <PriorityTag priority={item.priority} />
                  </span>
                </span>

                <span className="hidden shrink-0 items-center gap-3.5 sm:flex">
                  <ProjectTag name={item.project} className="text-[0.6875rem]" />
                  <PriorityTag priority={item.priority} />
                  {item.due ? (
                    <Tag tone={item.overdue ? "danger" : "neutral"} filled={item.overdue}>
                      {item.due}
                    </Tag>
                  ) : null}
                </span>

                <ChevronRight className="mt-0.5 size-4 shrink-0 text-subtle/60 transition-colors group-hover:text-muted-foreground sm:mt-0" />
              </button>
            </li>
          ))}
        </RowList>
      </Panel>
    </Section>
  )
}
