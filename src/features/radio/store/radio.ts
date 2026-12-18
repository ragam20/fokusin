import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { id } from '@/lib/values'

export type Track = {
  id: string
  title: string
  kind: 'url' | 'file' | 'ambient' | 'youtube'
  videoId?: string
  needsTitle?: boolean
  url?: string
  favorite?: boolean
}

export const ambient: Track[] = [
  { id: 'space', title: 'Deep Space', kind: 'ambient' },
  { id: 'engine', title: 'Engine Hum', kind: 'ambient' },
  { id: 'brown', title: 'Brown Noise', kind: 'ambient' },
]

const validVideoId = /^[a-zA-Z0-9_-]{11}$/
const watchUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`

export function parseLinks(text: string, queue: Track[]) {
  const seen = new Set(queue.map(t => t.url))
  const tracks: Track[] = []
  const errors: { line: number; message: string }[] = []
  text.split(/\r?\n/).forEach((raw, i) => {
    if (!raw.trim()) return
    const line = i + 1
    let url: URL
    try {
      url = new URL(raw.trim())
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error()
    } catch {
      errors.push({ line, message: 'Use a valid HTTPS audio, radio or YouTube URL.' })
      return
    }
    const host = url.hostname
    if (/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(host)) {
      const [, type, pathId] = url.pathname.split('/')
      const videoId = /(^|\.)youtu\.be$/.test(host) ? type
        : type === 'watch' ? url.searchParams.get('v')
        : ['shorts', 'live', 'embed'].includes(type) ? pathId : null
      if (!videoId || !validVideoId.test(videoId)) {
        errors.push({ line, message: 'Use an individual YouTube video link.' })
      } else if (seen.has(watchUrl(videoId))) {
        errors.push({ line, message: 'Duplicate YouTube video.' })
      } else {
        seen.add(watchUrl(videoId))
        tracks.push({ id: id(), kind: 'youtube', videoId, url: watchUrl(videoId), title: 'Loading title…', needsTitle: true })
      }
      return
    }
    if (/(^|\.)spotify\.com$/.test(host) || /\.html?$/i.test(url.pathname)) {
      errors.push({ line, message: 'Use the audio stream instead of a web page.' })
      return
    }
    url.hash = ''
    if (seen.has(url.href)) {
      errors.push({ line, message: 'Duplicate URL.' })
      return
    }
    seen.add(url.href)
    const file = url.pathname.split('/').pop()
    tracks.push({ id: id(), kind: 'url', url: url.href, title: file?.includes('.') ? file : host })
  })
  return { tracks, errors }
}

const initial = {
  queue: [] as Track[], current: '', volume: 0.5, muted: false, sync: false,
  shuffle: false, repeat: 'off' as 'off' | 'all' | 'one',
}
const key = 'fokusin-radio'
export const usePlayback = create(() => ({
  video: 0, playing: false, loading: false, time: 0, duration: 0, failed: [] as string[], error: '', warning: '',
}))

export const useRadio = create(persist(() => initial, {
  name: key, version: 1,
  storage: createJSONStorage<typeof initial>(() => ({
    getItem(name) {
      try { return localStorage.getItem(name) } catch { return null }
    },
    setItem(name, value) {
      try { localStorage.setItem(name, value) } catch {
        usePlayback.setState({ warning: 'Radio settings could not be saved on this device.' })
      }
    },
    removeItem: name => localStorage.removeItem(name),
  })),
  merge(raw, defaults): typeof initial {
    const data = raw as Partial<typeof initial> | undefined
    if (!Array.isArray(data?.queue)) return defaults
    const queue = data.queue.filter(t => t && typeof t.id === 'string' && typeof t.title === 'string' &&
      (t.kind === 'file' || (t.kind === 'ambient' && ambient.some(a => a.id === t.id)) ||
        (t.kind === 'youtube' && typeof t.videoId === 'string' && validVideoId.test(t.videoId) &&
          t.url === watchUrl(t.videoId)) ||
        (t.kind === 'url' && typeof t.url === 'string' && t.url.startsWith('https://'))))
    for (const track of queue) {
      if (track.kind === 'youtube' && track.needsTitle === undefined &&
          (track.title === `YouTube · ${track.videoId}` || track.title === track.url)) {
        track.title = 'Loading title…'
        track.needsTitle = true
      }
    }
    return {
      queue, current: queue.find(t => t.id === data.current)?.id ?? queue[0]?.id ?? '',
      volume: typeof data.volume === 'number' && data.volume >= 0 && data.volume <= 1 ? data.volume : 0.5,
      sync: data.sync === true, muted: data.muted === true, shuffle: data.shuffle === true,
      repeat: data.repeat === 'one' || data.repeat === 'all' ? data.repeat : 'off',
    }
  },
}))

export function resolveTitle(id: string, title?: string) {
  const { queue } = useRadio.getState()
  const track = queue.find(t => t.id === id && t.needsTitle)
  if (!track) return
  const name = title?.trim()
  useRadio.setState({ queue: queue.map(t => t === track
    ? { ...t, title: name || 'YouTube Video', needsTitle: !name } : t) })
}

async function loadTitles(tracks: Track[]) {
  const pending = tracks.filter(t => t.kind === 'youtube' && t.needsTitle)
  async function worker() {
    for (let track = pending.shift(); track; track = pending.shift()) {
      const params = new URLSearchParams({ url: watchUrl(track.videoId!), format: 'json' })
      try {
        const response = await fetch(`https://www.youtube.com/oembed?${params}`, { signal: AbortSignal.timeout(8000) })
        const data = response.ok ? await response.json() : null
        resolveTitle(track.id, typeof data?.title === 'string' ? data.title : undefined)
      } catch {
        resolveTitle(track.id)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, pending.length) }, worker))
}

void loadTitles(useRadio.getState().queue)

export function append(tracks: Track[]) {
  if (!tracks.length) return
  useRadio.setState(s => ({ queue: [...s.queue, ...tracks], current: s.current || tracks[0].id }))
  void loadTitles(tracks)
}

export async function fileData(key: string, action: 'get' | 'put' | 'delete', file?: File) {
  return new Promise<Blob | undefined>((resolve, reject) => {
    const request = indexedDB.open('fokusin-radio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('tracks')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('tracks', action === 'get' ? 'readonly' : 'readwrite')
      const store = tx.objectStore('tracks')
      const op = action === 'put' ? store.put(file, key) : action === 'get' ? store.get(key) : store.delete(key)
      tx.oncomplete = () => resolve(action === 'get' ? op.result : undefined)
      tx.onabort = () => reject(tx.error)
      db.close()
    }
  })
}
