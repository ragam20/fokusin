import type { TimerMode, TimerState } from './engine'

const messages = {
  focus: [
    ['🚀 Back in orbit!', "Your next mission awaits. Let's make this time count."],
    ['🛸 Ready for takeoff?', 'Systems ready. One task, full focus.'],
    ['🌌 Mission time!', "A fresh start among the stars. You've got this."],
  ],
  shortBreak: [
    ['☕ Time to recharge!', 'Great work, astronaut. Stretch and take a deep breath.'],
    ['🌙 A little space to breathe', 'Mission complete. Give your eyes a rest from the screen.'],
    ['🪐 Entering rest orbit', "You've earned a breather. Let your mind drift a little."],
  ],
  longBreak: [
    ['🏆 Mission accomplished!', "A full focus cycle complete. You've earned this break."],
    ['🛰️ Docking at the space station', 'Outstanding work, astronaut. Take time to fully recharge.'],
    ['🌅 Enjoy the view!', "You've traveled far today. Step away and relax."],
  ],
} as const

const phases = { focus: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' }
const positions: Record<TimerMode, number> = { focus: 0, shortBreak: 0, longBreak: 0 }
let storageBlocked = false

export function notificationMessage({ mode, durationMs, status }: TimerState) {
  const options = messages[mode]
  const key = `fokusin:notification:v1:${mode}`
  let index = positions[mode]
  try {
    const saved = storageBlocked ? index : Number(localStorage.getItem(key) ?? index)
    if (Number.isInteger(saved) && saved >= 0 && saved < options.length) index = saved
  } catch {
    storageBlocked = true
  }

  const [title, message] = options[index]
  const minutes = durationMs / 60000
  const phase = `${phases[mode]} ${status === 'running' ? 'started' : 'ready to start'}`
  return {
    title,
    body: `${phase} · ${minutes} minute${minutes === 1 ? '' : 's'}\n${message}`,
    advance() {
      positions[mode] = (index + 1) % options.length
      if (storageBlocked) return
      try {
        localStorage.setItem(key, String(positions[mode]))
      } catch {
        // A stale stored index must not override subsequent in-memory advances.
        storageBlocked = true
      }
    },
  }
}
