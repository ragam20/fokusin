import { natural } from '@/lib/values'
import type { TimerState } from '@/features/timer/utils/engine'

export interface DailyMission {
  date: string
  target: number
  sessions: number
  minutes: number
}

export const maxTarget = 50

function localDay(time: number) {
  const date = new Date(time)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
}

export function restoreMission(input?: Partial<DailyMission>, now = Date.now()): DailyMission {
  const date = localDay(now)
  const { target = 8, sessions = 0, minutes = 0 } = input ?? {}
  const valid = input?.date === date && natural(sessions) && natural(minutes) &&
    minutes >= sessions && minutes <= sessions * 99
  return {
    date,
    target: natural(target) && target > 0 && target <= maxTarget ? target : 8,
    sessions: valid ? sessions : 0,
    minutes: valid ? minutes : 0,
  }
}

export function updateMission(mission: DailyMission, now: number, finished?: TimerState) {
  const today = localDay(now)
  const current = mission.date === today ? mission : restoreMission(mission, now)
  // A session recovered on reopening belongs to the day it ended.
  if (finished?.mode !== 'focus' || finished.targetTimestamp === null ||
    localDay(finished.targetTimestamp) !== today) return current
  return {
    ...current,
    sessions: current.sessions + 1,
    minutes: current.minutes + finished.durationMs / 60000,
  }
}
