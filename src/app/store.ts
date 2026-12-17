import {
  advanceJourney, applyTravelPlan, restoreJourney, type JourneyState, type PlanetId, type TravelPlan,
} from '@/features/journey/store/model'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { restoreSettings, settingsSlice, type Settings } from '@/features/settings/store/model'
import { edit, taskSlice, type Tasks, type TaskAction } from '@/features/tasks/store/model'
import { transition, timerSlice, type TimerState, type Action } from '@/features/timer/utils/engine'

interface SavedState extends Tasks {
  journey: JourneyState
  settings: Settings
  timer: TimerState
}
interface State extends SavedState {
  animateTravel: boolean
}
export const storageHealth = create<{ failed: boolean }>(() => ({ failed: false }))
let cached: string | null = null
function read() {
  if (!storageHealth.getState().failed) {
    try {
      return localStorage.getItem('fokusin')
    } catch {
      storageHealth.setState({ failed: true })
    }
  }
  return cached
}
const storage = createJSONStorage<SavedState>(() => ({
  getItem() {
    cached = read()
    try {
      const data = JSON.parse(cached ?? 'null')
      return data?.version === 1 || data?.version === 2 ? cached : null
    } catch {
      return null
    }
  },
  setItem(key, value) {
    cached = value
    if (!storageHealth.getState().failed) {
      try {
        localStorage.setItem(key, value)
      } catch {
        storageHealth.setState({ failed: true })
      }
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      storageHealth.setState({ failed: true })
    }
  },
}))
function restoreState(raw: unknown): SavedState {
  const data = raw as Partial<SavedState> | undefined
  const settings = restoreSettings(data?.settings ?? null)
  const { timer } = timerSlice(settings, data?.timer)
  const journey = restoreJourney(data?.journey, timer.completedFocusSessions)
  return { settings, timer, journey, ...taskSlice(data) }
}

export const useStore = create<State>()(
  persist((): State => ({
    ...settingsSlice, ...timerSlice(settingsSlice.settings), ...taskSlice(),
    journey: restoreJourney(undefined, 0), animateTravel: false,
  }), {
    name: 'fokusin',
    version: 2,
    storage,
    migrate: restoreState,
    partialize: ({ timer, settings, tasks, activeId, journey }) =>
      ({ timer, settings, tasks, activeId, journey }),
    merge: (raw) => ({ ...restoreState(raw), animateTravel: false }),
  }),
)

// Refresh inside the lock so every mutation observes the latest session and task.
function commit(change?: (s: State, now: number) => Partial<State>, onFinish?: () => void) {
  const run = () => {
    if (read() !== cached) void useStore.persist.rehydrate()
    const state = useStore.getState()
    const now = Date.now()
    const timer = transition(state.timer, 'finish', state.settings, now)
    if (timer !== state.timer) {
      const credit =
        state.timer.mode === 'focus' ? edit(state, 'credit', state.activeId ?? undefined) : {}
      const journey = advanceJourney(state.journey, timer.completedFocusSessions)
      useStore.setState({
        timer, ...credit, journey,
        animateTravel: journey !== state.journey && !!onFinish && !document.hidden,
      })
      onFinish?.()
    }
    if (change) useStore.setState(change(useStore.getState(), now))
  }
  if (!storageHealth.getState().failed && navigator.locks) {
    return navigator.locks.request('fokusin', run).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'SecurityError') return run()
      throw error
    })
  }
  run()
}
export const reconcile = (onFinish?: () => void) => commit(undefined, onFinish)
export function control(action: Action) {
  const expected = useStore.getState().timer.sessionId
  return commit(({ timer, settings }, now) => ({
    timer: transition(timer, action, settings, now, expected),
  }))
}
export const task = (action: TaskAction, key?: string, title?: string) =>
  commit((s) => edit(s, action, key, title))
export const configure = (input: Settings) =>
  commit(({ timer }, now) => {
    const settings = restoreSettings(input)
    const current = { ...timer, cycleFocusSessions: timer.cycleFocusSessions % settings.interval }
    return {
      settings,
      timer:
        timer.status === 'idle' && timer.durationMs !== settings[timer.mode] * 60000
          ? transition(current, 'reset', settings, now)
          : current,
    }
  })

export const travelTo = (currentPlanet: PlanetId) =>
  commit(({ journey, timer }) => ({
    journey: { ...journey, currentPlanet, journeyStartedAtSession: timer.completedFocusSessions },
    animateTravel: true,
  }))

export const saveTravelPlan = (plan: TravelPlan) =>
  commit(({ journey, timer }) => ({
    journey: applyTravelPlan(journey, plan, timer.completedFocusSessions),
  }))

export const restoreBackground = (failed: PlanetId, previous: PlanetId) =>
  commit(({ journey }) => journey.currentPlanet === failed
    ? { journey: { ...journey, currentPlanet: previous }, animateTravel: false }
    : {})
