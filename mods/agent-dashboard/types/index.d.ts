export type AgentPhase = 'running' | 'waiting' | 'done' | 'failed'

export type AgentRow = {
  id: string
  name: string
  type: string
  phase: AgentPhase
  activity: string
  toolCount: number
  startedAt: number
  updatedAt: number
}

declare module 'claude-code' {
  interface PluginState {
    'agent-dashboard': { agents: Shaped<AgentRow[]> }
  }
}
