import { useEffect, useRef } from 'react'
import { animate } from 'motion/react'
import type { TimerState } from '@/features/timer/utils/engine'
import './living-atmosphere.css'

type Props = Pick<TimerState, 'mode' | 'status'> & { pulse: number; reduced: boolean }

export function LivingAtmosphere({ mode, status, pulse, reduced }: Props) {
  const layer = useRef<HTMLDivElement>(null)
  const wave = useRef<HTMLDivElement>(null)
  const previousPulse = useRef(pulse)
  const rate = status === 'paused' ? 0.28 : mode === 'longBreak' ? 0.7 : 1

  useEffect(() => {
    const sky = layer.current
    if (!sky || reduced) return

    // Adjust the existing loops in place so changing modes never resets their phase.
    const sync = () => {
      for (const animation of sky.getAnimations({ subtree: true })) {
        if (!(animation instanceof CSSAnimation)) continue
        animation.updatePlaybackRate(rate)
        if (document.hidden) animation.pause()
        else if (animation.playState === 'paused') animation.play()
      }
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [rate, reduced])

  useEffect(() => {
    const changed = pulse !== previousPulse.current
    previousPulse.current = pulse
    if (!changed || reduced || document.hidden || !wave.current) return
    const sweep = animate(wave.current, { x: ['-100%', '260%'], opacity: [0, 1, 0] },
      { duration: 2.2, ease: 'easeInOut' })
    const stop = () => sweep.cancel()
    document.addEventListener('visibilitychange', stop, { once: true })
    return () => {
      document.removeEventListener('visibilitychange', stop)
      stop()
    }
  }, [pulse, reduced])

  return (
    <div className="atmosphere mix-blend-screen" ref={layer}>
      <div className="orbital-glow absolute left-0 top-0 right-[30%] bottom-[13%] opacity-65" />
      <div className="aurora">
        <div className="aurora-ribbon" />
        <div className="aurora-veil" />
      </div>
      <div className="horizon-light">
        <div className="rim-flow" />
        <div className="rim-reflection" />
        <div className="rim-wave" ref={wave} />
      </div>
      <div className="sunlight">
        <div className="solar-halo" />
        <div className="solar-rays" />
        <div className="solar-flare" />
      </div>
    </div>
  )
}
