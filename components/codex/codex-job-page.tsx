"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Check, ChevronRight, Circle, FileCode2, Play, Search, Square, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { codexStatusLabel, type CodexChangedFile, type CodexJob, type CodexJobStatus } from "@/lib/codex-data"

type Tab = "overview" | "changes" | "activity" | "logs"
const tabs: { id: Tab; label: string }[] = [{ id: "overview", label: "Обзор" }, { id: "changes", label: "Изменения" }, { id: "activity", label: "Активность" }, { id: "logs", label: "Логи" }]

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return <section className={cn("flex flex-col gap-3", className)}><h2 className="text-[0.8125rem] font-medium text-foreground">{title}</h2>{children}</section>
}

function JobStatus({ status, duration }: { status: CodexJobStatus; duration?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 text-[0.75rem]", status === "failed" ? "text-danger" : status === "running" ? "text-brand" : "text-muted-foreground")}><span className={cn("size-1.5 rounded-full bg-current", status === "running" && "animate-pulse")} />{codexStatusLabel[status]}{duration ? ` · ${duration}` : ""}</span>
}

function Verification({ job }: { job: CodexJob }) {
  if (!job.verification.length) return <p className="text-[0.75rem] text-subtle">Проверки ещё не запускались.</p>
  return <ul className="flex flex-col gap-1">{job.verification.map((check) => <li key={check.label} className="flex items-center justify-between gap-4 rounded-lg px-2 py-2 hover:bg-elevated/50"><span className="flex min-w-0 items-center gap-2 text-[0.75rem]"><span className={cn("grid size-4 shrink-0 place-items-center rounded-full", check.passed ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>{check.passed ? <Check className="size-3" /> : <X className="size-3" />}</span>{check.label}</span><span className={cn("text-[0.6875rem] tabular-nums", check.passed ? "text-muted-foreground" : "text-danger")}>{check.result}</span></li>)}</ul>
}

function RelatedWork({ job }: { job: CodexJob }) {
  const rows = [{ label: "Проект", value: job.projectName, href: `/projects/${job.projectId}` }, ...(job.taskId ? [{ label: "Задача", value: job.taskTitle!, href: `/tasks?task=${job.taskId}` }] : []), ...(job.conversationId ? [{ label: "Разговор", value: job.conversationTitle!, href: "/chats" }] : [])]
  return <ul className="flex flex-col">{rows.map((row) => <li key={row.label}><Link href={row.href} className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-elevated/60"><span><span className="block text-[0.625rem] text-subtle">{row.label}</span><span className="mt-0.5 block text-[0.75rem] text-muted-foreground group-hover:text-foreground">{row.value}</span></span><ChevronRight className="size-3.5 text-subtle" /></Link></li>)}</ul>
}

function Overview({ job, status, onShowChanges }: { job: CodexJob; status: CodexJobStatus; onShowChanges: () => void }) {
  const isRunning = status === "running"
  return <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
    <div className="flex min-w-0 flex-col gap-8">
      <Section title="Задача"><p className="max-w-2xl text-[0.875rem] leading-relaxed text-muted-foreground">{job.objective}</p><div className="flex flex-col gap-1.5 rounded-lg bg-surface p-3"><p className="text-[0.6875rem] text-subtle">Ожидаемый результат</p><ul className="flex flex-col gap-1.5">{job.expected.map((item) => <li key={item} className="flex gap-2 text-[0.75rem] leading-relaxed text-muted-foreground"><span className="text-brand">·</span>{item}</li>)}</ul></div></Section>
      <Section title={isRunning ? "Сейчас" : status === "failed" ? "Не удалось завершить задачу" : "Результат"}>
        {isRunning ? <div className="rounded-xl border border-border bg-surface p-4"><p className="text-[0.8125rem] font-medium">{job.latest}</p><p className="mt-1 text-[0.6875rem] text-subtle">Codex выполняет задачу · {job.duration}</p></div> : status === "failed" ? <div className="rounded-xl bg-danger/5 p-4"><p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{job.failure}</p></div> : <div className="rounded-xl bg-surface p-4"><p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{status === "stopped" ? "Остановлено пользователем. Изменения сохранены локально." : job.result}</p>{job.risks ? <div className="mt-4 border-t border-border pt-3"><p className="text-[0.6875rem] text-subtle">Риски</p><p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">{job.risks}</p></div> : null}</div>}
        {job.activity.length ? <ul className="flex flex-col gap-1">{job.activity.slice(0, 4).map((item) => <li key={item.id} className="grid grid-cols-[44px_1fr] gap-2 px-2 py-1.5 text-[0.75rem]"><span className="text-subtle tabular-nums">{item.at}</span><span className="text-muted-foreground">{item.title}</span></li>)}</ul> : null}
      </Section>
      <Section title="Проверки"><Verification job={job} /></Section>
      <Section title="Что изменил Codex"><ul className="flex flex-col gap-2">{job.changeSummary.length ? job.changeSummary.map((item) => <li key={item} className="flex gap-2 text-[0.8125rem] leading-relaxed text-muted-foreground"><Check className="mt-0.5 size-3.5 shrink-0 text-success" />{item}</li>) : <li className="text-[0.75rem] text-subtle">Изменений пока нет.</li>}</ul>{job.changedFiles.length ? <button type="button" onClick={onShowChanges} className="w-fit text-[0.75rem] text-brand hover:underline">Открыть {job.changedFiles.length} изменённых файла</button> : null}</Section>
    </div>
    <aside className="flex flex-col gap-7">
      <Section title="Контекст"><dl className="flex flex-col gap-3 rounded-xl bg-surface p-4"><div><dt className="text-[0.625rem] text-subtle">Репозиторий</dt><dd className="mt-0.5 text-[0.75rem] text-muted-foreground">{job.repository}</dd></div><div><dt className="text-[0.625rem] text-subtle">Ветка</dt><dd className="mt-0.5 break-all text-[0.75rem] text-muted-foreground">{job.branch ?? "—"}</dd></div><div><dt className="text-[0.625rem] text-subtle">Начато</dt><dd className="mt-0.5 text-[0.75rem] text-muted-foreground">{job.startedAt ?? "Ещё не начато"}</dd></div>{job.endedAt ? <div><dt className="text-[0.625rem] text-subtle">Завершено</dt><dd className="mt-0.5 text-[0.75rem] text-muted-foreground">{job.endedAt}</dd></div> : null}</dl></Section>
      <Section title="Связано"><RelatedWork job={job} /></Section>
    </aside>
  </div>
}

function FileList({ files, selected, onSelect }: { files: CodexChangedFile[]; selected?: CodexChangedFile; onSelect: (file: CodexChangedFile) => void }) {
  return <div className="flex flex-col gap-2"><p className="px-2 text-[0.6875rem] text-subtle">Изменённые файлы · {files.length}</p><div className="flex gap-1 overflow-x-auto pb-1 lg:flex-col">{files.map((file) => <button type="button" key={file.path} onClick={() => onSelect(file)} className={cn("flex min-w-[230px] items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[0.75rem] transition-colors lg:min-w-0", selected?.path === file.path ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-surface")}><span className={cn("font-mono text-[0.6875rem]", file.kind === "A" ? "text-success" : "text-brand")}>{file.kind}</span><span className="min-w-0 flex-1 truncate">{file.path}</span><span className="shrink-0 text-[0.625rem] tabular-nums"><span className="text-success">+{file.additions}</span>{file.deletions ? <span className="ml-1 text-danger">−{file.deletions}</span> : null}</span></button>)}</div></div>
}

function DiffViewer({ file }: { file?: CodexChangedFile }) {
  if (!file) return <div className="grid min-h-64 place-items-center rounded-xl border border-border text-[0.75rem] text-subtle">Нет изменённых файлов</div>
  return <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface"><div className="flex items-center gap-2 border-b border-border px-3 py-2"><FileCode2 className="size-3.5 text-subtle" /><span className="truncate font-mono text-[0.6875rem] text-muted-foreground">{file.path}</span></div><div className="overflow-x-auto py-2 font-mono text-[0.75rem] leading-6 [scrollbar-width:thin]"><table className="w-full min-w-[680px] border-collapse"><tbody>{file.diff.map((line, index) => <tr key={`${line.content}-${index}`} className={cn(line.type === "add" && "bg-success/7", line.type === "remove" && "bg-danger/7")}><td className="w-12 select-none px-2 text-right text-subtle/60 tabular-nums">{line.oldNumber}</td><td className="w-12 select-none border-r border-border px-2 text-right text-subtle/60 tabular-nums">{line.newNumber}</td><td className={cn("whitespace-pre px-3 text-muted-foreground", line.type === "add" && "text-success", line.type === "remove" && "text-danger")}>{line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}{line.content}</td></tr>)}</tbody></table></div></div>
}

function Changes({ job }: { job: CodexJob }) {
  const [selectedPath, setSelectedPath] = useState(job.changedFiles[0]?.path)
  const selected = job.changedFiles.find((file) => file.path === selectedPath)
  return <div className="grid min-w-0 gap-5 lg:grid-cols-[270px_minmax(0,1fr)]"><FileList files={job.changedFiles} selected={selected} onSelect={(file) => setSelectedPath(file.path)} /><DiffViewer file={selected} /></div>
}

function Activity({ job }: { job: CodexJob }) {
  return <section className="mx-auto max-w-2xl"><h2 className="mb-5 text-[0.8125rem] font-medium">Ход работы</h2>{job.activity.length ? <ol className="flex flex-col">{job.activity.map((item, index) => <li key={item.id} className="grid grid-cols-[52px_18px_1fr] gap-3"><time className="pt-0.5 text-right text-[0.6875rem] text-subtle tabular-nums">{item.at}</time><span className="relative flex justify-center"><span className={cn("relative z-[1] mt-1.5 size-2 rounded-full", item.state === "error" ? "bg-danger" : item.state === "current" ? "bg-brand" : "bg-muted-foreground")} />{index < job.activity.length - 1 ? <span className="absolute inset-y-3 w-px bg-border" /> : null}</span><div className="min-h-16 pb-6"><p className="text-[0.8125rem] text-muted-foreground">{item.title}</p>{item.detail ? <p className="mt-1 text-[0.6875rem] text-subtle">{item.detail}</p> : null}</div></li>)}</ol> : <p className="rounded-xl bg-surface p-8 text-center text-[0.75rem] text-subtle">Работа ещё не началась</p>}</section>
}

function Logs({ job }: { job: CodexJob }) {
  const [query, setQuery] = useState("")
  const logs = useMemo(() => job.logs.filter((log) => `${log.time} ${log.level} ${log.message}`.toLowerCase().includes(query.toLowerCase())), [job.logs, query])
  return <section className="flex flex-col gap-3"><label className="relative block max-w-sm"><Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle" /><span className="sr-only">Поиск по логам</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск по логам" className="h-8 w-full rounded-lg border border-input bg-surface pr-3 pl-8 text-[0.75rem] placeholder:text-subtle" /></label><div className="min-h-72 overflow-x-auto rounded-xl border border-border bg-surface p-4 font-mono text-[0.6875rem] leading-6 [scrollbar-width:thin]">{logs.length ? logs.map((log, index) => <div key={`${log.time}-${index}`} className="grid min-w-[620px] grid-cols-[76px_54px_1fr] gap-3"><span className="text-subtle">{log.time}</span><span className={cn(log.level === "ERROR" ? "text-danger" : log.level === "WARN" ? "text-warning" : "text-muted-foreground")}>{log.level}</span><span className="text-muted-foreground">{log.message}</span></div>) : <p className="text-subtle">Ничего не найдено</p>}</div></section>
}

function ContinueComposer({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (value: string) => void }) {
  const [value, setValue] = useState("")
  if (!open) return null
  return <div className="fixed inset-0 z-50 grid place-items-center p-4"><button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={onClose} /><section role="dialog" aria-modal="true" aria-labelledby="continue-title" className="relative flex w-full max-w-md flex-col gap-4 rounded-xl border border-border bg-elevated p-5"><div className="flex items-center justify-between"><h2 id="continue-title" className="text-[0.9375rem] font-semibold">Продолжить работу</h2><Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Закрыть"><X /></Button></div><label className="flex flex-col gap-1.5 text-[0.75rem] text-muted-foreground">Что сделать дальше?<textarea autoFocus value={value} onChange={(e) => setValue(e.target.value)} rows={4} placeholder="Например: проверь edge case с двумя refresh" className="resize-none rounded-lg border border-input bg-surface px-3 py-2 text-[0.8125rem] text-foreground placeholder:text-subtle" /></label><div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={onClose}>Отмена</Button><Button size="sm" disabled={!value.trim()} onClick={() => onSubmit(value)}><Play />Продолжить</Button></div></section></div>
}

export function CodexJobPage({ job }: { job: CodexJob }) {
  const [tab, setTab] = useState<Tab>("overview")
  const [status, setStatus] = useState(job.status)
  const [stopConfirm, setStopConfirm] = useState(false)
  const [continueOpen, setContinueOpen] = useState(false)
  return <>
    <div className="mx-auto flex w-full max-w-[1440px] flex-col px-4 py-5 md:px-8 md:py-7">
      <Link href="/codex" className="mb-5 inline-flex w-fit items-center gap-1.5 text-[0.75rem] text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" />К Codex</Link>
      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0"><h1 className="text-balance text-[1.25rem] leading-tight font-semibold tracking-tight">{job.title}</h1><p className="mt-1 text-[0.75rem] text-muted-foreground">{job.projectName} · {job.repository}</p><div className="mt-2"><JobStatus status={status} duration={job.duration} /></div></div>
        <div className="flex shrink-0 gap-2">{status === "running" ? <Button variant="outline" size="sm" onClick={() => setStopConfirm(true)}><Square />Остановить</Button> : status !== "queued" ? <Button size="sm" onClick={() => setContinueOpen(true)}><Play />Продолжить</Button> : null}</div>
      </header>
      <nav className="-mx-4 flex overflow-x-auto border-b border-border px-4 [scrollbar-width:none] md:-mx-0 md:px-0" aria-label="Разделы задачи">{tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={cn("shrink-0 border-b-2 px-3 py-3 text-[0.75rem] transition-colors", tab === item.id ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>{item.label}{item.id === "changes" && job.changedFiles.length ? ` · ${job.changedFiles.length}` : ""}</button>)}</nav>
      <div className="min-w-0 py-7">{tab === "overview" ? <Overview job={job} status={status} onShowChanges={() => setTab("changes")} /> : tab === "changes" ? <Changes job={job} /> : tab === "activity" ? <Activity job={job} /> : <Logs job={job} />}</div>
    </div>
    {stopConfirm ? <div className="fixed inset-0 z-50 grid place-items-center p-4"><button type="button" aria-label="Закрыть" className="absolute inset-0 bg-background/80" onClick={() => setStopConfirm(false)} /><section role="dialog" aria-modal="true" aria-labelledby="stop-job-title" className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border bg-elevated p-5"><div><h2 id="stop-job-title" className="text-[0.9375rem] font-semibold">Остановить Codex?</h2><p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">Текущие изменения останутся в рабочем каталоге.</p></div><div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => setStopConfirm(false)}>Отмена</Button><Button variant="destructive" size="sm" onClick={() => { setStatus("stopped"); setStopConfirm(false) }}>Остановить</Button></div></section></div> : null}
    <ContinueComposer open={continueOpen} onClose={() => setContinueOpen(false)} onSubmit={() => { setStatus("running"); setContinueOpen(false) }} />
  </>
}
