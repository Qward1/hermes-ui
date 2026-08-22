"use client"

import { ChevronRight } from "lucide-react"
import {
  PolicyNote,
  Segmented,
  SettingRow,
  SettingSelect,
  SettingToggle,
  SettingValue,
  SettingsLink,
  SettingsSection,
} from "@/components/settings/settings-primitives"
import { SourceRow } from "@/components/system/system-primitives"
import { dataSources, server, systemFacts, type UserSettings } from "@/lib/system-data"
import { automations } from "@/lib/automations-data"

export type SectionProps = {
  settings: UserSettings
  set: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void
  onOpenSources: () => void
}

export function GeneralSettings({ settings, set }: SectionProps) {
  return (
    <SettingsSection id="general" title="Общие">
      <SettingRow
        label="Язык интерфейса"
        control={
          <SettingSelect
            label="Язык интерфейса"
            value={settings.language}
            onChange={(value) => set("language", value)}
            options={[
              { id: "ru", label: "Русский" },
              { id: "en", label: "English" },
            ]}
          />
        }
      />
      <SettingRow
        label="Часовой пояс"
        hint="Используется для напоминаний и автоматизаций."
        control={
          <SettingSelect
            label="Часовой пояс"
            value={settings.timezone}
            onChange={(value) => set("timezone", value)}
            options={[
              { id: "Europe/Moscow", label: "Europe/Moscow" },
              { id: "Europe/Belgrade", label: "Europe/Belgrade" },
              { id: "Asia/Tbilisi", label: "Asia/Tbilisi" },
            ]}
          />
        }
      />
      <SettingRow
        label="При открытии Hermes"
        control={
          <SettingSelect
            label="Начальная страница"
            value={settings.startPage}
            onChange={(value) => set("startPage", value)}
            options={[
              { id: "today", label: "Сегодня" },
              { id: "chats", label: "Чаты" },
              { id: "projects", label: "Проекты" },
            ]}
          />
        }
      />
      <SettingRow
        label="Тема"
        hint="Светлая тема появится позже — сейчас интерфейс рассчитан на тёмную."
        stacked
        control={
          <Segmented
            label="Тема"
            value={settings.theme}
            onChange={(value) => set("theme", value)}
            options={[
              { id: "dark", label: "Тёмная" },
              { id: "system", label: "Системная", disabled: true },
              { id: "light", label: "Светлая", disabled: true },
            ]}
          />
        }
      />
    </SettingsSection>
  )
}

export function HermesSettings({ settings, set }: SectionProps) {
  return (
    <SettingsSection id="hermes" title="Hermes">
      <SettingRow
        label="Стиль ответов"
        stacked
        control={
          <Segmented
            label="Стиль ответов"
            value={settings.responseStyle}
            onChange={(value) => set("responseStyle", value)}
            options={[
              { id: "short", label: "Кратко" },
              { id: "balanced", label: "Сбалансированно" },
              { id: "detailed", label: "Подробно" },
            ]}
          />
        }
      />
      <SettingRow
        label="Инициативность Hermes"
        hint="Определяет, насколько часто Hermes предлагает следующие действия самостоятельно."
        stacked
        control={
          <Segmented
            label="Инициативность Hermes"
            value={settings.proactivity}
            onChange={(value) => set("proactivity", value)}
            options={[
              { id: "conservative", label: "Консервативная" },
              { id: "balanced", label: "Сбалансированная" },
              { id: "proactive", label: "Проактивная" },
            ]}
          />
        }
      />
    </SettingsSection>
  )
}

export function TelegramSettings({ settings, set }: SectionProps) {
  return (
    <SettingsSection id="telegram" title="Telegram">
      <SettingRow label="Статус" control={<SettingValue>Подключён</SettingValue>} />
      <SettingRow label="Доступ" control={<SettingValue>Только мой аккаунт</SettingValue>} />
      <SettingRow
        label="Topics"
        hint="Каждый topic использует отдельный контекст разговора."
        control={<SettingValue>Включено</SettingValue>}
      />
      <SettingRow
        label="Основное место для уведомлений"
        stacked
        control={
          <Segmented
            label="Основное место для уведомлений"
            value={settings.telegramPrimary ? "telegram" : "web"}
            onChange={(value) => set("telegramPrimary", value === "telegram")}
            options={[
              { id: "telegram", label: "Telegram" },
              { id: "web", label: "Web" },
            ]}
          />
        }
      />
      <SettingRow label="Morning Brief" control={<SettingValue>Inbox</SettingValue>} />
      <SettingRow label="Evening Brief" control={<SettingValue>Inbox</SettingValue>} />
      <SettingsLink href="/automations" label="Настроить автоматизации" />
    </SettingsSection>
  )
}

export function NotificationSettings({ settings, set }: SectionProps) {
  return (
    <SettingsSection id="notifications" title="Уведомления">
      <SettingRow
        label="Напоминания"
        control={
          <SettingToggle
            label="Напоминания"
            checked={settings.notifyReminders}
            onChange={(value) => set("notifyReminders", value)}
            onLabel="Включены"
            offLabel="Выключены"
          />
        }
      />
      <SettingRow
        label="Завершение Codex"
        control={
          <SettingToggle
            label="Завершение Codex"
            checked={settings.notifyCodex}
            onChange={(value) => set("notifyCodex", value)}
          />
        }
      />
      <SettingRow
        label="Ошибки системы"
        stacked
        control={
          <Segmented
            label="Ошибки системы"
            value={settings.notifyErrors}
            onChange={(value) => set("notifyErrors", value)}
            options={[
              { id: "all", label: "Все" },
              { id: "important", label: "Только важные" },
            ]}
          />
        }
      />
      <SettingRow
        label="Routine status updates"
        stacked
        control={
          <Segmented
            label="Routine status updates"
            value={settings.notifyRoutine}
            onChange={(value) => set("notifyRoutine", value)}
            options={[
              { id: "silent", label: "Без звука" },
              { id: "off", label: "Не показывать" },
            ]}
          />
        }
      />
    </SettingsSection>
  )
}

export function MemorySettings({ settings, set }: SectionProps) {
  return (
    <SettingsSection id="memory" title="Память">
      <SettingRow
        label="Автоматическая память"
        hint="Hermes может сохранять подтверждённые решения, значимые результаты и важные изменения проекта."
        stacked
        control={
          <Segmented
            label="Автоматическая память"
            value={settings.autoMemory}
            onChange={(value) => set("autoMemory", value)}
            options={[
              { id: "explicit", label: "Только явно" },
              { id: "conservative", label: "Консервативная" },
            ]}
          />
        }
      />
      <SettingRow
        label="Routine messages"
        control={
          <SettingToggle
            label="Routine messages"
            checked={settings.routineMessages}
            onChange={(value) => set("routineMessages", value)}
            onLabel="Сохранять"
            offLabel="Не сохранять"
          />
        }
      />
      <SettingRow label="Записей в памяти" control={<SettingValue>{systemFacts.memorySummary}</SettingValue>} />
      <SettingsLink href="/memory" label="Открыть память" />
    </SettingsSection>
  )
}

export function CodexSettings({ settings, set }: SectionProps) {
  return (
    <SettingsSection id="codex" title="Codex">
      <SettingRow label="Статус" control={<SettingValue>Авторизован</SettingValue>} />
      <SettingRow
        label="Одновременные задачи"
        hint={`Рекомендуется для текущего сервера ${server.cpuCores} CPU / ${server.memoryTotalGb} GB RAM.`}
        control={
          <SettingSelect
            label="Одновременные задачи"
            value={settings.codexConcurrency}
            onChange={(value) => set("codexConcurrency", value)}
            options={[
              { id: "1", label: "1" },
              { id: "2", label: "2" },
            ]}
          />
        }
      />
      <SettingRow
        label="Очередь"
        control={
          <SettingValue>
            {systemFacts.codexQueued === 1 ? "1 задача" : `${systemFacts.codexQueued} задач`}
          </SettingValue>
        }
      />
      <SettingRow
        label="Хранить служебные логи"
        control={
          <SettingSelect
            label="Хранить служебные логи"
            value={settings.codexRetention}
            onChange={(value) => set("codexRetention", value)}
            options={[
              { id: "7", label: "7 дней" },
              { id: "14", label: "14 дней" },
              { id: "30", label: "30 дней" },
            ]}
          />
        }
      />
      <SettingRow
        label="Лимит хранилища"
        control={
          <SettingSelect
            label="Лимит хранилища"
            value={settings.codexLimit}
            onChange={(value) => set("codexLimit", value)}
            options={[
              { id: "1", label: "1 GB" },
              { id: "2", label: "2 GB" },
              { id: "5", label: "5 GB" },
            ]}
          />
        }
      />
      <PolicyNote
        title="Опасные действия всегда требуют подтверждения"
        body="Production deploy, push, удаление данных и критические системные операции."
      />
      <SettingsLink href="/codex" label="Открыть Codex" />
    </SettingsSection>
  )
}

export function AutomationSettings({ settings }: SectionProps) {
  const brief = automations.find((item) => item.id === "morning-brief")
  const evening = automations.find((item) => item.id === "evening-summary")

  return (
    <SettingsSection id="automations" title="Автоматизации">
      <SettingRow
        label="Часовой пояс"
        hint="Берётся из общих настроек."
        control={<SettingValue>{settings.timezone}</SettingValue>}
      />
      {brief ? (
        <SettingRow label={brief.title} control={<SettingValue>{brief.scheduleTime}</SettingValue>} />
      ) : null}
      {evening ? (
        <SettingRow label={evening.title} control={<SettingValue>{evening.scheduleTime}</SettingValue>} />
      ) : null}
      <SettingRow label="Активных автоматизаций" control={<SettingValue>{systemFacts.activeAutomations}</SettingValue>} />
      <SettingsLink href="/automations" label="Открыть автоматизации" />
    </SettingsSection>
  )
}

export function DataSettings({ onOpenSources }: SectionProps) {
  return (
    <SettingsSection id="data" title="Данные и контекст">
      <div className="py-1">
        <ul className="flex flex-col divide-y divide-border/60">
          {dataSources.map((source) => (
            <SourceRow key={source.id} source={source} onSelect={onOpenSources} />
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-1.5 py-3.5">
        <p className="text-[0.75rem] leading-relaxed text-muted-foreground">
          Hermes использует данные только из подключённых источников и текущего разговора.
        </p>
        <p className="text-[0.75rem] leading-relaxed text-muted-foreground">
          Полная история разговоров не загружается автоматически в каждый запрос.
        </p>
      </div>
      <button
        type="button"
        onClick={onOpenSources}
        className="group mt-3 flex items-center justify-between gap-3 rounded-lg bg-elevated/60 px-3 py-2.5 text-left transition-colors outline-none hover:bg-elevated focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        <span className="text-[0.8125rem] text-muted-foreground group-hover:text-foreground">
          Управление источниками
        </span>
        <ChevronRight className="size-3.5 shrink-0 text-subtle" aria-hidden />
      </button>
    </SettingsSection>
  )
}
