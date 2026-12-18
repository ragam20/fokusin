import { useStore } from '@/app/store'
import { fileData, resolveTitle, usePlayback, useRadio, type Track } from '../store/radio'
import { embed, type VideoPlayer } from './youtube'
import { atmosphere } from './ambient'

const state = useRadio.getState
const update = usePlayback.setState
let frame: ReturnType<typeof embed> | undefined
let video: VideoPlayer | undefined
let wantsVideo = false
let frameTimeout: number | undefined
let audio: HTMLAudioElement | undefined
let context: AudioContext | undefined
let output: GainNode | undefined
let stopAmbient: (() => void) | undefined
let source: MediaElementAudioSourceNode | undefined
let objectUrl = ''
let loaded = ''
let generation = 0
let timeout: number | undefined
let channel: BroadcastChannel | undefined
let claim = ''
let owner = false
let shuffled: string[] = []
export let analyser: AnalyserNode | undefined

function volume() {
  const { muted, volume } = state()
  const level = muted ? 0 : volume
  if (video) {
    video.setVolume(Math.round(volume * 100))
    if (muted) video.mute()
    else video.unMute()
  }
  if (output) output.gain.value = level
  if (audio && !source) audio.volume = level
}

function release() {
  generation++
  wantsVideo = false
  video = undefined
  const previous = frame
  frame = undefined
  clearTimeout(frameTimeout)
  previous?.destroy()
  clearTimeout(timeout)
  stopAmbient?.()
  stopAmbient = undefined
  source?.disconnect()
  source = undefined
  if (audio) {
    const old = audio
    audio = undefined
    old.pause()
    old.removeAttribute('src')
    old.load()
  }
  if (objectUrl) URL.revokeObjectURL(objectUrl)
  objectUrl = loaded = ''
  update({ video: 0, time: 0, duration: 0, playing: false, loading: false })
}

export function pause() {
  if (usePlayback.getState().video) {
    wantsVideo = false
    video?.pauseVideo()
  } else if (stopAmbient || usePlayback.getState().loading) release()
  else audio?.pause()
  clearTimeout(timeout)
  update({ playing: false, loading: false })
}

export function seek(time: number) {
  if (audio && Number.isFinite(audio.duration)) audio.currentTime = time
}

function nextId(direction: number, automatic: boolean, excluded: string[] = []) {
  const { queue, current, repeat, shuffle } = state()
  if (automatic && repeat === 'one') return current
  let order = queue.map(t => t.id)
  if (shuffle) {
    if (!shuffled.length) {
      shuffled = order.filter(id => id !== current)
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const first = shuffled[i]
        shuffled[i] = shuffled[j]
        shuffled[j] = first
      }
      shuffled.unshift(current)
    }
    order = shuffled
  }
  const index = order.indexOf(current)
  for (let i = 1; i <= order.length; i++) {
    const n = index + i * direction
    if (automatic && repeat === 'off' && n >= order.length) break
    const id = order[(n + order.length) % order.length]
    if (!excluded.includes(id)) return id
  }
}

export function skip(direction: number) {
  const id = nextId(direction, false)
  if (id) void play(id)
}

function failed(track: Track, reason?: string) {
  const ids = [...new Set([...usePlayback.getState().failed, track.id])]
  release()
  update({ failed: ids, error: reason ?? `Can't play ${track.title}. Check the stream or re-add the file.` })
  const next = nextId(1, false, ids)
  if (next) void play(next, true)
}

function claimPlayback() {
  owner = true
  claim = `${Date.now()}-${Math.random()}`
  channel?.postMessage(claim)
}

export function closeVideo() {
  if (usePlayback.getState().video) release()
}

export function attachVideo(host: HTMLElement) {
  const id = loaded
  const track = state().queue.find(t => t.id === id)
  if (!track?.videoId) return
  const videoId = track.videoId
  function unavailable() {
    if (frame === instance) {
      release()
      update({ error: 'Could not load YouTube. Check your connection and press Play to retry.' })
    }
  }
  function title() {
    const name = video?.getVideoData?.().title || video?.getIframe().title
    if (!name || name === 'YouTube video player') return
    resolveTitle(id, name)
  }
  const instance = embed(host, videoId, {
    onReady() {
      if (frame !== instance) return
      clearTimeout(frameTimeout)
      video = instance.player
      volume()
      title()
      if (wantsVideo && !document.hidden) video?.playVideo()
    },
    onStateChange({ data }) {
      if (frame !== instance) return
      if (data === 1) {
        if (document.hidden) return pause()
        wantsVideo = true
        title()
        update({ playing: true, loading: false, error: usePlayback.getState().failed.length ? usePlayback.getState().error : '' })
        claimPlayback()
      } else if (data === 2) {
        wantsVideo = false
        update({ playing: false, loading: false })
      } else if (data === 0) {
        const next = nextId(1, true)
        release()
        if (next) void play(next)
      }
    },
    onAutoplayBlocked() {
      if (frame !== instance) return
      wantsVideo = false
      update({ playing: false, loading: false, error: 'Press Play in the YouTube player to begin.' })
    },
    onError({ data }) {
      if (frame !== instance) return
      const reason = data === 101 || data === 150 ? 'The owner disabled embedding.'
        : data === 100 ? 'Video is private or unavailable.'
        : data === 153 ? 'Open Fokusin on HTTPS or localhost to enable embeds.'
        : 'YouTube playback failed.'
      failed(track, `${track.title} · ${reason}`)
    },
  }, unavailable)
  frame = instance
  frameTimeout = window.setTimeout(unavailable, 20000)
  return () => {
    if (frame === instance) release()
  }
}

function loadMedia(track: Track, url: string) {
  const media = new Audio()
  audio = media
  if (track.kind === 'file' && context && analyser) {
    source = context.createMediaElementSource(media)
    source.connect(analyser)
  }
  media.ontimeupdate = media.ondurationchange = () => {
    if (media === audio) update({ time: media.currentTime, duration: media.duration || 0 })
  }
  media.onerror = () => {
    if (media !== audio) return
    if (usePlayback.getState().playing || usePlayback.getState().loading) failed(track)
    else release()
  }
  media.onwaiting = () => {
    if (media !== audio || media.paused) return
    clearTimeout(timeout)
    timeout = window.setTimeout(() => failed(track), 20000)
  }
  media.onplaying = () => {
    if (media !== audio || media.paused) return
    clearTimeout(timeout)
    update({ loading: false, playing: true })
  }
  media.onended = () => {
    if (media !== audio) return
    const next = nextId(1, true)
    release()
    if (next) void play(next)
  }
  media.src = url
}

export async function play(id = state().current, retry = false) {
  const track = state().queue.find(t => t.id === id)
  if (!track) return
  if (loaded !== id || (!audio && !frame) || usePlayback.getState().loading) release()
  const token = ++generation
  if (id !== state().current) useRadio.setState({ current: id })
  update({ loading: true, ...(!retry && { failed: [], error: '' }) })
  loaded = id
  if (track.kind === 'youtube') {
    if (document.hidden) {
      release()
      update({ error: 'Return to Space Radio and press Play to watch YouTube.' })
      return
    }
    wantsVideo = true
    if (!frame) update({ video: token })
    else video?.playVideo()
    return
  }
  try {
    if (track.kind !== 'url' && window.AudioContext) {
      if (!context) {
        context = new AudioContext()
        analyser = context.createAnalyser()
        analyser.fftSize = 512
        output = context.createGain()
        analyser.connect(output).connect(context.destination)
      }
      timeout = window.setTimeout(() => {
        release()
        update({ error: 'Press Play to enable audio in this tab.' })
      }, 4000)
      await context.resume()
      if (token !== generation) return
    }
    clearTimeout(timeout)
    if (track.kind === 'ambient') {
      if (!context || !analyser) throw new Error()
      volume()
      stopAmbient = atmosphere(context, id, analyser)
      update({ playing: true, loading: false })
    } else {
      if (!audio) {
        if (track.kind === 'file') {
          const blob = await fileData(id, 'get')
          if (token !== generation) return
          if (!blob) throw new Error()
          objectUrl = URL.createObjectURL(blob)
        }
        loadMedia(track, track.url ?? objectUrl)
      }
      volume()
      timeout = window.setTimeout(() => failed(track), 20000)
      await audio!.play()
      if (token !== generation) return
    }
    claimPlayback()
  } catch (e) {
    if (token !== generation) return
    if (e instanceof DOMException && e.name === 'NotAllowedError') {
      release()
      update({ error: 'Press Play to allow audio in this tab.' })
    } else failed(track)
  }
}

export function toggle() {
  const { playing, loading } = usePlayback.getState()
  if (playing || loading) pause()
  else void play()
}

export function remove(track: Track) {
  const queue = state().queue.filter(t => t.id !== track.id)
  if (state().current === track.id) {
    release()
    useRadio.setState({ queue, current: queue[0]?.id ?? '' })
  } else useRadio.setState({ queue })
  if (track.kind === 'file') void fileData(track.id, 'delete').catch(() =>
    update({ warning: 'Could not remove the file from device storage.' }))
}

export function connectPlayer() {
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel('fokusin-radio')
    channel.onmessage = ({ data }) => {
      if (data > claim) {
        owner = false
        pause()
      }
    }
  }
  function onStorage(event: StorageEvent) {
    if (event.key === 'fokusin-radio') void useRadio.persist.rehydrate()
  }
  function onVisibility() {
    if (document.hidden && usePlayback.getState().video) pause()
  }
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('storage', onStorage)
  const unlisten = useRadio.subscribe((next, prev) => {
    if (loaded && next.current !== loaded) release()
    if (next.shuffle !== prev.shuffle || next.queue.length !== prev.queue.length ||
        next.queue.some((t, i) => prev.queue[i].id !== t.id)) shuffled = []
    if (next.volume !== prev.volume || next.muted !== prev.muted) volume()
  })
  const unsubscribe = useStore.subscribe(({ timer }, prev) => {
    if (!state().sync || (timer.status === prev.timer.status && timer.mode === prev.timer.mode)) return
    if (timer.status !== 'running' || timer.mode !== 'focus') pause()
    else if ((owner || document.hasFocus()) && !usePlayback.getState().playing) void play()
  })
  return () => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('storage', onStorage)
    unsubscribe()
    unlisten()
    release()
    channel?.close()
    void context?.close()
    context = analyser = output = undefined
  }
}
