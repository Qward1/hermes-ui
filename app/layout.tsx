import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { AgentsProvider } from '@/components/agents/agents-store'
import { SkillsProvider } from '@/components/skills/skills-store'
import { ModelsProvider } from '@/components/models/models-store'
import { TasksProvider } from '@/components/tasks/tasks-store'
import './globals.css'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'Hermes — личная система работы',
  description:
    'Hermes: задачи, проекты, напоминания, память и Codex в одном спокойном рабочем пространстве.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#151517',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" className={`dark ${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-background font-sans antialiased">
        <ModelsProvider>
          <AgentsProvider>
            <SkillsProvider>
              <TasksProvider>{children}</TasksProvider>
            </SkillsProvider>
          </AgentsProvider>
        </ModelsProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
