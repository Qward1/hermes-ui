"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Clock3, Play, Square, Terminal, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SelectField } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { codexJobs, codexStatusLabel, type CodexJob, type CodexJobStatus } from "@/lib/codex-data"

const filters = [
  { id: "all", label: "Все" },
  { id: "working", label: "В работе" },
  { id: "completed", label: "Завершённые" },
] as const

type Filter = (typeof filters)[number]["id"]

function Status({ status, duration }: { status: CodexJobStatus; duration?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[0.75rem]", status === "failed" ? "text-danger" : status === "running" ? "text-brand" : "text-muted-foreground")}>
      <span className={cn("size-1.5 rounded-full bg-current", status === "running" && "animate-pulse")} aria-hidden />
      {codexStatusLabel[status]}{duration ? ` · ${duration}` : ""}
    </span>
  )
}

function StopDialog({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: () => void }) {
  useEffect(() => {
    if (!open) return
    const handler = (event: KeyboardEvent) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="presentation">
      <button type="button" aria-label="Закрыть подтверждение" className="absolute inset-0 bg-background/80" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="stop-title" className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border bg-elevated p-5 shadow-2xl">
        <div className="flex flex-col gap-1.5"><h2 id="stop-title" className="text-[0.9375rem] font-semibold">Остановить Codex?</h2><p className="text-[0.8125rem] leading-relaxed text-muted-foreground">Текущие изменения останутся в рабочем каталоге.</p></div>
        <div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={onClose}>Отмена</Button><Button variant="destructive" size="sm" onClick={onConfirm}>Остановить</Button></div>
      </section>
    </div>
  )
}

function StartDialog({ open, queueFull, onClose }: { open: boolean; queueFull: boolean; onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false)
  const [project, setProject] = useState("contact-center")
  const [linkedTask, setLinkedTask] = useState("none")
  useEffect(() => { if (!open) { setSubmitted(false); setProject("contact-center"); setLinkedTask("none") } }, [open])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="start-title" className="relative flex w-full max-w-lg flex-col gap-5 rounded-xl border border-border bg-elevated p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4"><div className="flex flex-col gap-1"><h2 id="start-title" className="text-[0.9375rem] font-semibold">{queueFull ? "Codex занят" : "Запустить Codex"}</h2><p className="text-[0.75rem] text-muted-foreground">{queueFull ? "1 задача выполняется · 1 ожидает" : "Новая локальная mock-задача"}</p></div><Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть"><X /></Button></div>
        {queueFull ? <p className="rounded-lg bg-surface p-4 text-[0.8125rem] leading-relaxed text-muted-foreground">Освободите очередь, чтобы добавить ещё одну задачу.</p> : submitted ? <p className="rounded-lg bg-brand-muted p-4 text-[0.8125rem] text-brand">Задача добавлена в очередь.</p> : <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
          <div className="flex flex-col gap-1.5 text-[0.75rem] text-muted-foreground">Проект<SelectField aria-label="Проект" value={project} onValueChange={setProject} options={[{ value: "contact-center", label: "Contact Center" }, { value: "ltv-hackathon", label: "LTV Hackathon" }, { value: "ocr-registry", label: "OCR Registry" }]} /></div>
          <label className="flex flex-col gap-1.5 text-[0.75rem] text-muted-foreground">Репозиторий<input defaultValue="contact-center" className="h-9 rounded-lg border border-input bg-surface px-3 text-[0.8125rem] text-foreground" /></label>
          <label className="flex flex-col gap-1.5 text-[0.75rem] text-muted-foreground">Задача / инструкция<textarea required rows={4} placeholder="Что нужно сделать?" className="resize-none rounded-lg border border-input bg-surface px-3 py-2 text-[0.8125rem] leading-relaxed text-foreground placeholder:text-subtle" /></label>
          <div className="flex flex-col gap-1.5 text-[0.75rem] text-muted-foreground">Связанная задача <span className="sr-only">необязательно</span><SelectField aria-label="Связанная задача" value={linkedTask} onValueChange={setLinkedTask} options={[{ value: "none", label: "Не выбрана" }, { value: "auth-gateway", label: "Исправить auth gateway" }]} /></div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={onClose}>Отмена</Button><Button type="submit" size="sm"><Play />Запустить</Button></div>
        </form>}
      </section>
    </div>
  )
}

function ActiveJob({ job, onStop }: { job: CodexJob; onStop: () => void }) {
  return <article className="rounded-xl border border-border bg-surface p-4 md:p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-muted text-brand"><Terminal className="size-4" /></span><div className="min-w-0"><Link href={`/codex/${job.id}`} className="text-[0.9375rem] font-medium hover:text-brand">{job.title}</Link><p className="mt-0.5 text-[0.75rem] text-muted-foreground">{job.projectName}</p><div className="mt-2"><Status status={job.status} duration={job.duration} /></div></div></div>
      <div className="flex gap-2 sm:shrink-0"><Button nativeButton={false} variant="outline" size="sm" render={<Link href={`/codex/${job.id}`} />}>Открыть<ArrowRight /></Button><Button variant="ghost" size="sm" onClick={onStop} className="text-muted-foreground hover:text-danger"><Square />Остановить</Button></div>
    </div>
    <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2"><div><p className="text-[0.6875rem] text-subtle">Последнее</p><p className="mt-1 text-[0.8125rem] text-muted-foreground">{job.latest}</p></div><div><p className="text-[0.6875rem] text-subtle">Начато</p><p className="mt-1 text-[0.8125rem] text-muted-foreground tabular-nums">{job.startedAt}</p></div></div>
  </article>
}

function QueuedJob({ job }: { job: CodexJob }) {
  return <Link href={`/codex/${job.id}`} className="group flex items-start justify-between gap-4 rounded-xl bg-surface/70 p-4 transition-colors hover:bg-surface">
    <div className="min-w-0"><p className="text-[0.875rem] font-medium group-hover:text-brand">{job.title}</p><p className="mt-1 text-[0.75rem] text-muted-foreground">{job.projectName}</p><p className="mt-2 text-[0.75rem] text-subtle">{job.latest}</p></div><Clock3 className="mt-0.5 size-4 shrink-0 text-subtle" />
  </Link>
}

function RecentRow({ job }: { job: CodexJob }) {
  return <li><Link href={`/codex/${job.id}`} className="group grid gap-2 rounded-lg px-2 py-3 transition-colors hover:bg-surface sm:grid-cols-[minmax(0,1fr)_150px_130px] sm:items-center">
    <div className="min-w-0"><p className="truncate text-[0.8125rem] font-medium group-hover:text-brand">{job.title}</p><p className="mt-0.5 text-[0.6875rem] text-subtle">{job.projectName}</p></div><Status status={job.status} duration={job.duration} /><span className="text-[0.6875rem] text-subtle sm:text-right">{job.endedAt?.startsWith("Вчера") ? "Вчера" : "Сегодня, 11:42"}</span>
  </Link></li>
}

export function CodexPage() {
  const [filter, setFilter] = useState<Filter>("all")
  const [runningStatus, setRunningStatus] = useState<CodexJobStatus>("running")
  const [stopOpen, setStopOpen] = useState(false)
  const [startOpen, setStartOpen] = useState(false)
  const running = { ...codexJobs[0], status: runningStatus }
  const queued = codexJobs.find((job) => job.status === "queued")!
  const recent = useMemo(() => codexJobs.filter((job) => {
    if (["running", "queued"].includes(job.status)) return false
    if (filter === "working") return false
    if (filter === "completed") return job.status === "completed"
    return true
  }), [filter])

  return <>
    <div className="mx-auto flex w-full max-w-[1260px] flex-col gap-7 px-4 py-6 md:px-8 md:py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1"><h1 className="text-[1.375rem] font-semibold tracking-tight">Codex</h1><p className="text-[0.8125rem] text-muted-foreground">{runningStatus === "running" ? "1 выполняется" : "Нет активных"} · 1 в очереди</p></div>
        <Button size="sm" onClick={() => setStartOpen(true)}><Play />Запустить Codex</Button>
      </header>
      <div className="flex gap-1 border-b border-border" role="tablist" aria-label="Фильтр задач">
        {filters.map((item) => <button key={item.id} role="tab" aria-selected={filter === item.id} onClick={() => setFilter(item.id)} className={cn("border-b-2 px-3 py-2 text-[0.75rem] transition-colors", filter === item.id ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>{item.label}</button>)}
      </div>
      {filter !== "completed" ? <div className="flex flex-col gap-7">
        <section className="flex flex-col gap-3"><h2 className="text-[0.8125rem] font-medium">Сейчас</h2>{runningStatus === "running" ? <ActiveJob job={running} onStop={() => setStopOpen(true)} /> : <div className="rounded-xl bg-surface/60 p-5"><p className="text-[0.875rem] font-medium">Codex свободен</p><p className="mt-1 text-[0.75rem] text-muted-foreground">Нет активных задач.</p></div>}</section>
        <section className="flex flex-col gap-3"><h2 className="text-[0.8125rem] font-medium">В очереди</h2><QueuedJob job={queued} /></section>
      </div> : null}
      {filter !== "working" ? <section className="flex flex-col gap-2"><div className="flex items-baseline justify-between"><h2 className="text-[0.8125rem] font-medium">Недавние</h2><span className="text-[0.6875rem] text-subtle tabular-nums">{recent.length}</span></div>{recent.length ? <ul className="flex flex-col divide-y divide-border">{recent.map((job) => <RecentRow key={job.id} job={job} />)}</ul> : <p className="rounded-xl bg-surface/60 px-4 py-8 text-center text-[0.75rem] text-subtle">Нет задач в этом фильтре</p>}</section> : null}
    </div>
    <StopDialog open={stopOpen} onClose={() => setStopOpen(false)} onConfirm={() => { setRunningStatus("stopped"); setStopOpen(false) }} />
    <StartDialog open={startOpen} queueFull={runningStatus === "running"} onClose={() => setStartOpen(false)} />
  </>
}
