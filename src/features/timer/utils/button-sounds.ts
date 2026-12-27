import type { TimerMode } from './engine'

export type ButtonSound = 'start' | 'resume' | TimerMode

const sweeps = {
  start: { from: 72, to: 210, duration: 0.45 },
  resume: { from: 130, to: 235, duration: 0.25 },
  focus: { from: 490, to: 820, duration: 0.22 },
  shortBreak: { from: 660, to: 430, duration: 0.28 },
  longBreak: { from: 440, to: 290, duration: 0.38 },
}

export function createButtonSound(context: AudioContext, sound: ButtonSound) {
  const { from, to, duration } = sweeps[sound]
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.round(rate * duration), rate)
  const samples = buffer.getChannelData(0)
  const engine = sound === 'start' || sound === 'resume'
  const echo = Math.round(rate * 0.12)
  let phase = 0
  let noise = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / (samples.length - 1)
    const hz = to + (from - to) * (1 - t) ** (engine ? 2 : 8)
    phase += 2 * Math.PI * hz / rate
    if (engine) {
      // A rising turbine with a soft rush of filtered noise.
      noise += 0.18 * (Math.random() * 2 - 1 - noise)
      const hum = Math.sin(phase) + 0.42 * Math.sin(2.03 * phase) + 0.14 * Math.sin(4.1 * phase)
      samples[i] = 0.09 * (hum + noise) * Math.sin(Math.PI * Math.sqrt(t))
    } else {
      const envelope = Math.min(1, i / (rate * 0.008)) * (1 - t) ** 3
      samples[i] = 0.075 * (Math.sin(phase) + 0.16 * Math.sin(2.1 * phase)) * envelope
      if (sound === 'longBreak' && i >= echo) samples[i] += 0.3 * (1 - t) * samples[i - echo]
    }
  }
  return buffer
}
