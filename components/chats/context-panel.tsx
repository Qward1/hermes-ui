import Link from "next/link"
import { ChevronRight, FolderKanban, ListChecks, Sparkles, Terminal, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskStatusTag } from "@/components/tasks/task-primitives"
import { getConversationContext, type Conversation } from "@/lib/conversations-data"

export function ContextPanel({ conversation, mobile = false, onClose }: { conversation: Conversation; mobile?: boolean; onClose?: () => void }) {
  const { project, tasks } = getConversationContext(conversation)
  return (
    <aside className={cn("flex h-full min-h-0 flex-col bg-surface", mobile ? "fixed inset-0 z-50" : "border-l border-border")} aria-label="Контекст разговора">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4"><div><h2 className="text-[0.8125rem] font-semibold text-foreground">Контекст</h2><p className="text-[0.625rem] text-subtle">Проект и связанные задачи</p></div>{mobile ? <button type="button" onClick={onClose} aria-label="Закрыть контекст" className="grid size-8 place-items-center rounded-lg text-subtle hover:bg-elevated hover:text-foreground"><X className="size-4" /></button> : null}</header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <section>
          <p className="mb-2 text-[0.625rem] font-medium tracking-[0.12em] text-subtle uppercase">Проект</p>
          <Link href={`/projects/${project.slug}`} className="group flex items-start gap-2.5 rounded-lg bg-elevated/60 p-3 transition-colors hover:bg-elevated">
            <FolderKanban className="mt-0.5 size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1"><span className="block text-[0.8125rem] font-medium text-foreground">{project.name}</span><span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-subtle">{project.focus}</span></span><ChevronRight className="mt-0.5 size-3.5 text-subtle transition-transform group-hover:translate-x-0.5" />
          </Link>
        </section>
        <section className="mt-7">
          <div className="mb-2 flex items-center justify-between"><p className="text-[0.625rem] font-medium tracking-[0.12em] text-subtle uppercase">Связанные задачи</p><span className="text-[0.625rem] text-subtle">{tasks.length}</span></div>
          <ul className="flex flex-col gap-1">
            {tasks.map((task) => <li key={task.id} className="rounded-lg px-2 py-2 transition-colors hover:bg-elevated"><div className="flex items-start gap-2"><ListChecks className="mt-0.5 size-3.5 shrink-0 text-subtle" /><div className="min-w-0"><p className="text-[0.75rem] leading-snug text-muted-foreground">{task.title}</p><TaskStatusTag status={task.status} className="mt-1" /></div></div></li>)}
          </ul>
        </section>
        <section className="mt-7">
          <p className="mb-2 text-[0.625rem] font-medium tracking-[0.12em] text-subtle uppercase">Участники</p>
          <div className="flex flex-col gap-2 text-[0.75rem] text-muted-foreground"><span className="flex items-center gap-2"><Sparkles className="size-3.5 text-brand" />Hermes · контекст и координация</span><span className="flex items-center gap-2"><Terminal className="size-3.5 text-subtle" />Codex · изменения в коде</span></div>
        </section>
      </div>
    </aside>
  )
}
