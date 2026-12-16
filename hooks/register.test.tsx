import { expect, mock, test } from 'claude-code/testing'

const NOW = Date.parse('2026-01-01T00:00:00Z')
const at = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString()

const BAND = {
  plugin: 'usage-limit-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 4 },
    view: {},
  },
} as const

test('the band shows context, 5 hour and weekly usage', async ($, on) => {
  mock.clock(on, { now: NOW })
  on('session.usage', () => ({
    value: {
      startedAt: NOW,
      context: { tokens: 506_000, window: 1_000_000, percent: 51 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 85, resetsAt: at(114) },
        { kind: 'seven_day', percentUsed: 81, resetsAt: at(49 * 60) },
      ],
    },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    const all = JSON.stringify(await ui.find({ type: 'Box' }))
    for (const word of ['Context', '506K/1M', '5h', '1h 54m', 'Week', '2d 1h']) {
      expect(all).toContain(word)
    }
    await ui.unmount()
  }
})
