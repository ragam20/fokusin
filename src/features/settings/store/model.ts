export const defaults = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  interval: 4,
  autoBreak: false,
  autoFocus: false,
  sound: true,
  desktopNotifications: false,
  three: true,
  spaceEvents: true,
  reduce: false,
}
export type Settings = typeof defaults
export const limits = { focus: 99, shortBreak: 99, longBreak: 99, interval: 12 }
export function restoreSettings(input: Partial<Settings> | null): Settings {
  const result = { ...defaults }
  for (const k of Object.keys(limits) as (keyof typeof limits)[]) {
    const v = input?.[k]
    if (v && Number.isInteger(v) && v > 0 && v <= limits[k]) result[k] = v
  }
  for (const k of ['autoBreak', 'autoFocus', 'sound', 'desktopNotifications', 'three', 'spaceEvents', 'reduce'] as const) {
    const v = input?.[k]
    if (typeof v === 'boolean') result[k] = v
  }
  return result
}
export const settingsSlice = { settings: defaults }
