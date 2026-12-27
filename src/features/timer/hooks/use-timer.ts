import { useEffect, useState } from 'react'
import { useStore, reconcile } from '@/app/store'
import alarm from '@/assets/audio/freesound_community-sci-fi-alarm-95054.mp3'
import door from '@/assets/audio/freesound_community-sci-fi-door-14782.mp3'
import { createButtonSound, type ButtonSound } from '../utils/button-sounds'
import { watchNotificationFocus } from '../utils/desktop-notifications'
import { remaining, type TimerMode } from '@/features/timer/utils/engine'

let audio: AudioContext | undefined
const sounds = new Map<string, AudioBuffer>()

async function loadSound(context: AudioContext, url: string) {
  try {
    const response = await fetch(url)
    const buffer = await context.decodeAudioData(await response.arrayBuffer())
    sounds.set(url, buffer)
  } catch (error) {
    console.warn('Could not load notification sound', error)
  }
}

function unlock() {
  if (!window.AudioContext) return
  if (!audio) {
    audio = new AudioContext()
    void loadSound(audio, alarm)
    void loadSound(audio, door)
  }
  if (audio.state === 'suspended') void audio.resume()
}

function play(buffer: AudioBuffer | undefined) {
  if (!audio || !buffer) return
  const source = audio.createBufferSource()
  source.buffer = buffer
  source.connect(audio.destination)
  source.start()
}

function playNotification(finishedMode: TimerMode) {
  if (audio?.state !== 'running' || !useStore.getState().settings.sound) return
  play(sounds.get(finishedMode === 'focus' ? alarm : door))
}

export function playButtonSound(sound: ButtonSound) {
  if (!audio || !useStore.getState().settings.buttonSounds) return
  if (!sounds.has(sound)) sounds.set(sound, createButtonSound(audio, sound))
  play(sounds.get(sound))
}

export function useTimer() {
  const timer = useStore((s) => s.timer)
  const notifications = useStore((s) => s.settings.desktopNotifications)
  useEffect(() => {
    if (notifications) return watchNotificationFocus()
  }, [notifications])
  const [now, setNow] = useState(Date.now)
  const [pulse, setPulse] = useState(0)
  useEffect(() => {
    const sync = () => {
      setNow(Date.now())
      void reconcile()
    }
    const storage = (e: StorageEvent) => {
      if (!e.key || e.key === 'fokusin') sync()
    }
    sync()
    window.addEventListener('storage', storage)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('click', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('storage', storage)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])
  useEffect(() => {
    if (timer.status !== 'running') return
    let handle: number
    function tick() {
      const time = Date.now()
      setNow(time)
      const left = remaining(timer, time)
      if (left === 0) {
        void reconcile(() => {
          setPulse(time)
          playNotification(timer.mode)
        })
        return
      }
      handle = window.setTimeout(tick, left % 1000 || 1000)
    }
    tick()
    return () => clearTimeout(handle)
  }, [timer])
  const ms = Math.min(timer.durationMs, remaining(timer, now))
  const seconds = Math.ceil(ms / 1000)
  const display = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  return { timer, display, progress: ms / timer.durationMs, pulse }
}
