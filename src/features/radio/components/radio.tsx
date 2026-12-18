import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { usePlayback, useRadio } from '../store/radio'
import { attachVideo, closeVideo, connectPlayer } from '../utils/player'

export function RadioVideo() {
  const host = useRef<HTMLDivElement>(null)
  const video = usePlayback(s => s.video)
  const title = useRadio(s => s.queue.find(t => t.id === s.current)?.title)
  useEffect(connectPlayer, [])
  useEffect(() => {
    if (video && host.current) return attachVideo(host.current)
  }, [video])

  if (!video) return null
  return (
    <section aria-label="YouTube player" className="
      shrink-0 overflow-hidden rounded-2xl border border-line bg-[#081324] shadow-xl
      stacked:sticky stacked:top-0 stacked:z-30 stacked:order-first stacked:mb-4 stacked:w-[min(100%,570px)]
    ">
      <div className="flex h-9 items-center gap-2 pl-3 text-sm">
        <span className="flex-1 truncate" title={title}>{title}</span>
        <button className="size-9 text-quiet" onClick={closeVideo} aria-label="Stop and close video"><X size={17}/></button>
      </div>
      <div ref={host} className="h-[200px] w-full bg-black [&_iframe]:block" />
    </section>
  )
}
