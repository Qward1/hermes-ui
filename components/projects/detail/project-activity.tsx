import { Section } from "@/components/ui/section"
import type { ProjectEvent } from "@/lib/projects-data"

/** Deliberately secondary: no panel, no icons, dimmer type. */
export function ProjectActivity({ events, title = "Последняя активность" }: { events: ProjectEvent[]; title?: string }) {
  if (events.length === 0) return null

  return (
    <Section title={title} quiet>
      <ul className="flex flex-col">
        {events.map((event) => (
          <li key={event.id} className="flex items-baseline gap-3 rounded-lg px-3 py-1.5">
            <span className="min-w-14 shrink-0 text-[0.6875rem] whitespace-nowrap text-subtle tabular-nums">
              {event.at}
            </span>
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{event.title}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
