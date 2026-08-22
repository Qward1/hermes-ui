import { AgentsProvider } from "@/components/agents/agents-store"

/** Holds agent state so the list and detail routes stay in sync locally. */
export default function AgentsLayout({ children }: { children: React.ReactNode }) {
  return <AgentsProvider>{children}</AgentsProvider>
}
