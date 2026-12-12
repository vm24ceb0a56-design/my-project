import { atom, read, update } from 'claude-code'
import type { AgentStatus, Register } from 'claude-code'

import type { AgentPhase, AgentRow } from '../types'

const PANE = 'agent-dashboard'
const TITLE = 'Agents'
const MAX_ROWS = 50
const ACTIVITY_MAX = 70
const SYNC_MS = 3000

// Change the tag when AgentRow's fields change: it declines what an earlier
// version stored, which outlives a reload.
const agents = atom({ plugin: 'agent-dashboard', key: 'agents' } as const, [], {
  shape: 'agents-1',
})

const LABEL: Record<AgentPhase, string> = {
  running: 'Running',
  waiting: 'Waiting',
  done: 'Done',
  failed: 'Failed',
}

const COLOR: Record<AgentPhase, string> = {
  running: 'success',
  waiting: 'warning',
  done: 'inactive',
  failed: 'error',
}

const phaseOf = (status: AgentStatus): AgentPhase => {
  if (status === 'running' || status === 'pending') return 'running'
  if (status === 'waiting' || status === 'idle') return 'waiting'
  if (status === 'completed') return 'done'
  return 'failed'
}

const clip = (text: string, max = ACTIVITY_MAX): string => {
  const line = text.replace(/\s+/g, ' ').trim()
  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}

// Picks the most telling argument of a tool call, whatever the tool.
const ARG_KEYS = ['description', 'command', 'file_path', 'pattern', 'url', 'query', 'path', 'prompt']

const describeCall = (tool: string, input: Record<string, unknown>): string => {
  const key = ARG_KEYS.find(k => typeof input[k] === 'string' && input[k] !== '')
  return key ? clip(`${tool}: ${String(input[key])}`) : tool
}

const patch = (id: string, change: Partial<AgentRow>) => (list: AgentRow[]) =>
  list.map(row => (row.id === id ? { ...row, ...change, updatedAt: Date.now() } : row))

const elapsed = (from: number, to: number): string => {
  const s = Math.max(0, Math.round((to - from) / 1000))
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'agent-dashboard',
      description: 'Show what your subagents are doing in a pane',
    })
    void $.ui.open({ id: PANE, title: TITLE })

    // Catch status changes no event announces (a background agent going idle).
    $.clock.every(SYNC_MS, async () => {
      const current = await read($, agents)
      if (!current.some(row => row.phase === 'running' || row.phase === 'waiting')) return
      const live = await $.agent.list()
      const byId = new Map(live.map(a => [a.id, a]))
      await update($, agents, list =>
        list.map(row => {
          const info = byId.get(row.id)
          if (!info || row.phase === 'done' || row.phase === 'failed') return row
          const phase = phaseOf(info.status)
          return phase === row.phase ? row : { ...row, phase, updatedAt: Date.now() }
        }),
      )
    })

    return next(e)
  })

  on('command.run', { command: 'agent-dashboard' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Agent dashboard opened.' }
  })

  on('agent.spawn', async ($, e, next) => {
    const spawned = await next(e)
    if (spawned.deny !== undefined || !spawned.agentId) return spawned
    const now = Date.now()
    const row: AgentRow = {
      id: spawned.agentId,
      name: e.description || e.subagentType,
      type: e.subagentType,
      phase: 'running',
      activity: 'Starting…',
      toolCount: 0,
      startedAt: now,
      updatedAt: now,
    }
    await update($, agents, list => [...list.filter(r => r.id !== row.id), row].slice(-MAX_ROWS))
    return spawned
  })

  on('tool.call', async ($, e, next) => {
    const id = e.agentId
    if (!id) return next(e)
    const activity = describeCall(e.tool, e as unknown as Record<string, unknown>)
    await update($, agents, list =>
      list.map(row =>
        row.id === id
          ? { ...row, phase: 'running', activity, toolCount: row.toolCount + 1, updatedAt: Date.now() }
          : row,
      ),
    )
    return next(e)
  })

  on('agent.report', async ($, e, next) => {
    const delivered = await next(e)
    const phase: AgentPhase = e.status === 'completed' ? 'done' : 'failed'
    const summary = e.text ? clip(e.text.split('\n').find(l => l.trim()) ?? '') : ''
    const activity = summary || (e.status === 'completed' ? 'Finished' : `Ended: ${e.status}`)
    await update($, agents, patch(e.agentId, { phase, activity }))
    return delivered
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, agents)
    const now = Date.now()
    const active = list.filter(r => r.phase === 'running' || r.phase === 'waiting').length
    const room = Math.max(1, Math.floor(((e.viewport?.rows ?? 24) - 3) / 2))
    // Active agents first, then the most recent finished ones.
    const order = (r: AgentRow) => (r.phase === 'running' ? 0 : r.phase === 'waiting' ? 1 : 2)
    const shown = [...list]
      .sort((a, b) => order(a) - order(b) || b.updatedAt - a.updatedAt)
      .slice(0, room)

    return (
      <Box flexDirection="column">
        <Text bold>
          Your agents · {active} active · {list.length - active} finished
        </Text>
        {list.length === 0 && <Text dimColor>No agents yet. They appear here when one starts.</Text>}
        {shown.map(row => (
          <Box flexDirection="column" key={row.id}>
            <Text wrap="truncate-end">
              <Text color={COLOR[row.phase]} bold>
                [{LABEL[row.phase]}]
              </Text>{' '}
              <Text bold>{row.name}</Text>
              <Text dimColor>
                {' '}
                ({row.type} · {row.toolCount} tools ·{' '}
                {elapsed(row.startedAt, row.phase === 'done' || row.phase === 'failed' ? row.updatedAt : now)})
              </Text>
            </Text>
            <Text dimColor wrap="truncate-end">
              {'  '}
              {row.activity}
            </Text>
          </Box>
        ))}
      </Box>
    )
  })
}
