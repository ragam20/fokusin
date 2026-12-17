import { id, natural } from '@/lib/values'
import type { Settings } from '@/features/settings/store/model'
export const modes = ['focus', 'shortBreak', 'longBreak'] as const
export type TimerMode = (typeof modes)[number]
export interface TimerState {
  mode: TimerMode
  status: 'idle' | 'running' | 'paused'
  durationMs: number
  remainingMs: number
  targetTimestamp: number | null
  sessionId: string
  lastCompletedSessionId: string | null
  completedFocusSessions: number
  cycleFocusSessions: number
}

export function fresh(mode: TimerMode, s: Settings, prev?: TimerState): TimerState {
  const durationMs = s[mode] * 60000
  return {
    mode,
    status: 'idle',
    durationMs,
    remainingMs: durationMs,
    targetTimestamp: null,
    sessionId: id(),
    lastCompletedSessionId: prev?.lastCompletedSessionId ?? null,
    completedFocusSessions: prev?.completedFocusSessions ?? 0,
    cycleFocusSessions: prev?.cycleFocusSessions ?? 0,
  }
}
export function remaining(t: TimerState, now: number) {
  return t.targetTimestamp === null ? t.remainingMs : Math.max(0, t.targetTimestamp - now)
}
export type Action = TimerMode | 'start' | 'pause' | 'reset' | 'skip' | 'finish'
export function transition(
  t: TimerState,
  action: Action,
  s: Settings,
  now: number,
  expected = t.sessionId,
): TimerState {
  if (expected !== t.sessionId) return t
  switch (action) {
    case 'start':
      return t.status === 'running'
        ? t
        : { ...t, status: 'running', targetTimestamp: now + t.remainingMs }
    case 'pause':
      return t.status === 'running'
        ? { ...t, status: 'paused', remainingMs: remaining(t, now), targetTimestamp: null }
        : t
    case 'reset':
      return fresh(t.mode, s, t)
    case 'skip':
    case 'finish': {
      const done = action === 'finish'
      if (
        done &&
        (t.status !== 'running' || remaining(t, now) > 0 || t.lastCompletedSessionId === expected)
      )
        return t
      const focus = t.mode === 'focus'
      const credit = Number(done && focus)
      const count = t.cycleFocusSessions + credit
      const long = credit && count >= s.interval
      const next = fresh(focus ? (long ? 'longBreak' : 'shortBreak') : 'focus', s, t)
      next.completedFocusSessions += credit
      next.cycleFocusSessions = long ? 0 : count
      if (done) next.lastCompletedSessionId = expected
      return (focus ? s.autoBreak : s.autoFocus) ? transition(next, 'start', s, now) : next
    }
    default:
      return fresh(action, s, t)
  }
}

export function timerSlice(s: Settings, t?: TimerState, now = Date.now()) {
  if (
    !t ||
    !modes.includes(t.mode) ||
    !['idle', 'paused', 'running'].includes(t.status) ||
    !natural(t.completedFocusSessions) ||
    !natural(t.cycleFocusSessions) ||
    t.cycleFocusSessions >= s.interval ||
    !t.sessionId ||
    typeof t.sessionId !== 'string' ||
    (t.lastCompletedSessionId !== null && typeof t.lastCompletedSessionId !== 'string') ||
    t.sessionId === t.lastCompletedSessionId ||
    !natural(t.durationMs) ||
    !t.durationMs ||
    t.durationMs % 60000 !== 0 ||
    t.durationMs > 5940000 ||
    !natural(t.remainingMs) ||
    !t.remainingMs ||
    t.remainingMs > t.durationMs ||
    (t.status === 'running'
      ? t.targetTimestamp === null ||
        !natural(t.targetTimestamp) ||
        t.targetTimestamp > now + t.durationMs
      : t.targetTimestamp !== null) ||
    (t.status === 'idle' && (t.remainingMs !== t.durationMs || t.durationMs !== s[t.mode] * 60000))
  )
    return { timer: fresh('focus', s) }
  return { timer: t }
}
