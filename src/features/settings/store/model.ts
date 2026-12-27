export const timerViews = ['full', 'compact', 'timerOnly', 'flip'] as const
export type TimerView = typeof timerViews[number]

export const defaults = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  interval: 4,
  autoBreak: false,
  autoFocus: false,
  buttonSounds: true,
  sound: true,
  desktopNotifications: false,
  timerView: 'full' as TimerView,
  three: true,
  spaceEvents: true,
  reduce: false,
}
export type Settings = typeof defaults
export const limits = { focus: 99, shortBreak: 99, longBreak: 99, interval: 12 }
export function restoreSettings(input: (Partial<Settings> & { compactTimer?: boolean }) | null): Settings {
  const result = { ...defaults }
  if (input?.timerView && timerViews.includes(input.timerView)) result.timerView = input.timerView
  else if (input?.compactTimer === true) result.timerView = 'compact'
  for (const k of Object.keys(limits) as (keyof typeof limits)[]) {
    const v = input?.[k]
    if (v && Number.isInteger(v) && v > 0 && v <= limits[k]) result[k] = v
  }
  for (const k of ['autoBreak', 'autoFocus', 'sound', 'desktopNotifications', 'three', 'spaceEvents', 'reduce'] as const) {
    const v = input?.[k]
    if (typeof v === 'boolean') result[k] = v
  }
  // Keep existing users who muted the timer silent until they opt in.
  result.buttonSounds = typeof input?.buttonSounds === 'boolean' ? input.buttonSounds : result.sound
  return result
}
export const settingsSlice = { settings: defaults }
