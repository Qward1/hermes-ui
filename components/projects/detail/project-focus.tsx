import { Section, Panel } from "@/components/ui/section"
import type { ProjectDetail } from "@/lib/projects-data"

export function ProjectFocus({ project }: { project: ProjectDetail }) {
  return (
    <Section title="Текущий фокус">
      <Panel className="px-3.5 py-3.5">
        <p className="text-[0.8125rem] leading-relaxed text-foreground">{project.focusSummary}</p>

        {project.focusDirections.length > 0 ? (
          <>
            <p className="mt-3 text-[0.6875rem] text-subtle">Основные направления</p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {project.focusDirections.map((direction) => (
                <li key={direction} className="flex items-start gap-2.5 text-[0.8125rem] leading-snug text-muted-foreground">
                  <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-brand/70" />
                  {direction}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </Panel>
    </Section>
  )
}
