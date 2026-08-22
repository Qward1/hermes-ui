import { Panel } from "@/components/ui/section"

/** Future modules live here. The empty state stays calm and honest. */
export function TabPlaceholder({ title, note }: { title: string; note: string }) {
  return (
    <Panel className="px-6 py-14">
      <p className="text-center text-sm font-medium text-foreground">{title}</p>
      <p className="mx-auto mt-1.5 max-w-[42ch] text-center text-[0.8125rem] leading-relaxed text-subtle">{note}</p>
    </Panel>
  )
}
