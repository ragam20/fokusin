import { useEffect, useRef } from 'react'
import { Heart, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { motion } from 'motion/react'
import { selectAccent, selectPalette, useStore } from '@/app/store'
import { Switch } from '@/components/ui/switch'
import { usePlayback, useRadio } from '../store/radio'
import { analyser, seek, skip, toggle } from '../utils/player'
import { Library, favorite } from './library'

export function Spectrum({ live, small, decorative }: { live: boolean; small?: boolean; decorative?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useStore(s => s.settings.reduce)
  const accent = useStore(selectAccent)
  const palette = useStore(selectPalette)
  const secondary = accent === palette.longBreak ? palette.focus : palette.longBreak
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const values = new Uint8Array(256)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function draw() {
      if (!ctx) return
      const dynamic = live && !reduced && !motion.matches && !document.hidden
      const measured = dynamic && !decorative && analyser
      if (measured) measured.getByteFrequencyData(values)
      const count = small ? 9 : 60
      const time = performance.now() / 250
      ctx.clearRect(0, 0, 600, 88)
      for (let i = 0; i < count; i++) {
        const distance = Math.abs(i - (count - 1) / 2)
        const level = measured ? values[Math.floor((small ? distance * 5 : distance) ** 1.55)] / 255
          : dynamic ? 0.25 + 0.65 * Math.sin(i * 1.7 + time * (1 + i % 3 / 5)) ** 2
          : 0.14 + 0.12 * Math.sin(i * 0.7) ** 2
        const h = 4 + level * (82 - 2 * distance)
        ctx.fillStyle = i < count / 2 ? accent : secondary
        ctx.fillRect(i * 10, 44 - h / 2, 5, h)
      }
      if (dynamic) frame = requestAnimationFrame(draw)
    }
    function restart() { cancelAnimationFrame(frame); draw() }
    draw()
    motion.addEventListener('change', restart)
    document.addEventListener('visibilitychange', restart)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', restart)
      document.removeEventListener('visibilitychange', restart)
    }
  }, [live, reduced, decorative, small, accent, secondary])
  return <canvas aria-hidden ref={ref} width={small ? 90 : 600} height={88} className={small ? 'h-6 w-8 shrink-0' : 'w-full'} />
}

function time(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

export function PlayerPanel({ active, expanded }: { active: boolean; expanded: boolean }) {
  const { queue, current, muted, volume, shuffle, repeat, sync } = useRadio()
  const { time: position, duration, loading, playing, warning, error } = usePlayback()
  const track = queue.find(t => t.id === current)
  const set = useRadio.setState
  const busy = playing || loading
  const slider = 'h-5 flex-1 cursor-pointer border-0 bg-transparent p-0 accent-accent'
  return (
    <div className="pb-5 [&_button:disabled]:opacity-40">
      <div className="my-3 rounded-2xl border border-line bg-[radial-gradient(ellipse_at_top,#12325626,#060e2026)] p-4">
        <motion.div className="overflow-hidden" initial={false}
          animate={{ height: expanded ? 0 : 'auto', opacity: expanded ? 0 : 1, marginBottom: expanded ? 0 : 8 }}>
          <Spectrum live={active && playing && !expanded} decorative={track?.kind === 'youtube' || track?.kind === 'url'}/>
        </motion.div>
        <div className="flex items-center justify-center gap-2">
          <strong title={track?.title} className="truncate font-heading text-lg">{track?.title ?? 'Tune into orbit'}</strong>
          {track && <button aria-label="Favorite current track" aria-pressed={!!track.favorite}
            className="size-8 shrink-0 rounded-full aria-pressed:text-accent" onClick={() => favorite(track)}>
            <Heart size={16} fill={track.favorite ? 'currentColor' : 'none'}/>
          </button>}
        </div>
        <div className="text-center text-xs text-[#97b5d5]">
          {loading ? 'Connecting…' : !track ? 'Three offline soundscapes available' : track.kind === 'ambient' ? 'Ambient · Loop'
            : track.kind === 'youtube' ? 'YouTube' : duration === Infinity ? 'LIVE' : track.kind === 'file' ? 'Local audio' : 'Audio stream'}
          {playing && track?.kind === 'url' && <span className="text-accent"> · Playing</span>}
        </div>
        {duration > 0 && Number.isFinite(duration) && <div className="mt-3 flex gap-2 font-mono text-xs">
          {time(position)}<input type="range" aria-label="Seek" className={slider} max={duration} value={position}
            onChange={e => seek(+e.target.value)}/>{time(duration)}
        </div>}
      </div>
      <div className="flex items-center justify-evenly [&_button]:size-10 [&_button]:rounded-full [&_button[aria-pressed=true]]:text-accent">
        <button aria-label="Shuffle" aria-pressed={shuffle} onClick={() => set({ shuffle: !shuffle })}><Shuffle size={17}/></button>
        <button aria-label="Previous track" disabled={!track} onClick={() => skip(-1)}><SkipBack size={19}/></button>
        <button className="size-12! bg-accent text-base shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_22%,transparent)] hover:bg-white hover:text-base"
          disabled={!track} aria-label={busy ? 'Pause music' : 'Play music'} onClick={toggle}>
          {busy ? <Pause fill="#03131b" color="#03131b"/> : <Play fill="#03131b" color="#03131b"/>}
        </button>
        <button aria-label="Next track" disabled={!track} onClick={() => skip(1)}><SkipForward size={19}/></button>
        <button aria-label={`Repeat: ${repeat}`} aria-pressed={repeat !== 'off'}
          onClick={() => set({ repeat: repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off' })}>
          {repeat === 'one' ? <Repeat1 size={17}/> : <Repeat size={17}/>}
        </button>
      </div>
      <div className="my-3 flex items-center gap-3 text-xs text-quiet">
        <button aria-label={muted ? 'Unmute' : 'Mute'} className="size-8" onClick={() => set({ muted: !muted })}>
          {muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}
        </button>
        <input type="range" aria-label="Music volume" className={slider} max={1} step={0.01} value={muted ? 0 : volume}
          onChange={e => set({ volume: +e.target.value, muted: false })}/>
        {Math.round(muted ? 0 : volume * 100)}%
      </div>
      {(error || warning) && <p role="status" className="mb-2 text-xs break-words text-amber-200">{error} {warning}</p>}
      <Library expanded={expanded} />
      <label className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
        Sync with focus timer
        <Switch checked={sync} onCheckedChange={sync => set({ sync })}/>
      </label>
    </div>
  )
}
