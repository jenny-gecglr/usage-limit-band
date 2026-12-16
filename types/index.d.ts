export type Win = { percent: number; resetsAt: string | null }

export type Usage = {
  /** Context window fill, 0-100; null before the first reading. */
  ctx: number | null
  /** Tokens in the context window. */
  tokens: number | null
  /** The model's context window, in tokens. */
  window: number
  /** 5 hour limit window; null when the account reports none. */
  five: Win | null
  /** Weekly limit window; null when the account reports none. */
  week: Win | null
}

declare module 'claude-code' {
  interface PluginState {
    'usage-limit-band': { usage: Usage | null }
  }
}
