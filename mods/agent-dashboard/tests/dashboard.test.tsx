import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'agent-dashboard',
  component: 'Pane',
  requestId: 'agent-dashboard',
  props: {
    title: 'Agents',
    isFocused: false,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('a subagent shows as running with its current tool call, on every surface', async ($, on) => {
  on('command.register', () => ({ value: { command: 'agent-dashboard' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.spawn', () => ({ model: 'haiku', agentId: 'a1' }))
  on('tool.call', () => ({ result: {} }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.agent.spawn({ subagentType: 'Explore', description: 'Research the sources', prompt: 'go' })
  await $.tool.call({ tool: 'Bash', command: 'grep -r TODO src', agentId: 'a1' })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Running/ }))?.text).toContain('Running')
    expect((await ui.find({ type: 'Text', text: /Research the sources/ }))).toBeTruthy()
    expect((await ui.find({ type: 'Text', text: /Bash: grep -r TODO src/ }))).toBeTruthy()
    await ui.unmount()
  }
})

test('an empty dashboard says so', async $ => {
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /No agents yet/ }))).toBeTruthy()
  await ui.unmount()
})
