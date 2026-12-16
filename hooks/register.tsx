import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Usage, Win } from '../types'

const usageAtom = atom({ plugin: 'usage-limit-band', key: 'usage' } as const, null)

// Colour by how full it is: green below 50%, yellow from 50%, red from 80%.
const GREEN = '#22c55e'
const YELLOW = '#eab308'
const RED = '#ef4444'
const tone = (p: number) => (p >= 80 ? RED : p >= 50 ? YELLOW : GREEN)

// Label colours, kept apart from the fill colours.
const CYAN = '#22d3ee'
const VIOLET = '#a78bfa'
const ORANGE = '#fb923c'

const EMPTY = '#3f3f46'
const BAR = 11 // bar length in blocks
const fill = (p: number) => Math.max(0, Math.min(BAR, Math.round((p * BAR) / 100)))
const full = (p: number) => '█'.repeat(fill(p))
const void_ = (p: number) => '█'.repeat(BAR - fill(p))

const short = (n: number) =>
  n >= 1_000_000 ? `${Math.round(n / 100_000) / 10}M` : n >= 1000 ? `${Math.round(n / 1000)}K` : `${n}`

const left = (iso: string | null, now: number) => {
  if (!iso) return ''
  const s = (Date.parse(iso) - now) / 1000
  if (!(s > 0)) return ''
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  return d >= 1 ? `${d}d ${h}h` : h >= 1 ? `${h}h ${m}m` : `${m}m`
}

type Limit = { kind: string; percentUsed: number; resetsAt?: string }

const win = (list: Limit[], kind: string): Win | null => {
  const r = list.find(x => x.kind === kind)
  return r ? { percent: Math.round(r.percentUsed), resetsAt: r.resetsAt ?? null } : null
}

const build = (
  context: { tokens?: number; window: number; percent?: number },
  rateLimits: Limit[],
): Usage => ({
  ctx: context.percent === undefined ? null : Math.round(context.percent),
  tokens: context.tokens ?? null,
  window: context.window,
  five: win(rateLimits, 'five_hour'),
  week: win(rateLimits, 'seven_day'),
})

export const register: Register = on => {
  // Read the first values when the session opens.
  on('session.start', async ($, e, next) => {
    try {
      const u = await $.session.usage()
      await update($, usageAtom, () => build(u.context, u.rateLimits))
    } catch {
      // No reading yet: the band stays empty until the first session.measure.
    }
    return next(e)
  })

  // Redraw whenever usage changes (context or limits).
  on('session.measure', async ($, e, next) => {
    await update($, usageAtom, () => build(e.context, e.rateLimits))
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const u = await read($, usageAtom)
    if (e.props.hasSurvey || u === null) return next(e)

    const now = await $.clock.now()
    const { Box, Text } = $.ui.resolve(e)
    const ctx = u.ctx ?? 0

    return (
      <Box width="100%" flexDirection="column" alignItems="center">
        <Text>
          <Text color={CYAN} weight="bold">Context </Text>
          <Text color={tone(ctx)} weight="bold">{full(ctx)}</Text><Text color={EMPTY}>{void_(ctx)}</Text><Text color={tone(ctx)} weight="bold"> {ctx}%</Text>
          <Text dimColor>
            {u.tokens === null ? '' : ` (${short(u.tokens)}/${short(u.window)})`}
          </Text>
          <Text dimColor>{u.five || u.week ? '  │  ' : ''}</Text>
          {u.five ? (
            <Text>
              <Text color={VIOLET} weight="bold">5h </Text>
              <Text color={tone(u.five.percent)} weight="bold">{full(u.five.percent)}</Text><Text color={EMPTY}>{void_(u.five.percent)}</Text><Text color={tone(u.five.percent)} weight="bold"> {u.five.percent}%</Text>
              <Text dimColor>
                {left(u.five.resetsAt, now) ? ` (${left(u.five.resetsAt, now)})` : ''}
              </Text>
            </Text>
          ) : (
            ''
          )}
          <Text dimColor>{u.five && u.week ? '  │  ' : ''}</Text>
          {u.week ? (
            <Text>
              <Text color={ORANGE} weight="bold">Week </Text>
              <Text color={tone(u.week.percent)} weight="bold">{full(u.week.percent)}</Text><Text color={EMPTY}>{void_(u.week.percent)}</Text><Text color={tone(u.week.percent)} weight="bold"> {u.week.percent}%</Text>
              <Text dimColor>
                {left(u.week.resetsAt, now) ? ` (${left(u.week.resetsAt, now)})` : ''}
              </Text>
            </Text>
          ) : (
            ''
          )}
        </Text>
      </Box>
    )
  })
}
