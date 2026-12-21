import { useEffect, useRef } from 'react'
import { animate } from 'motion/react'
import type { TimerState } from '@/features/timer/utils/engine'
import './living-atmosphere.css'

type Props = Pick<TimerState, 'mode' | 'status'> & {
  pulse: number
  reduced: boolean
  whirlpool?: { image: string; mobile: string }
}

export function LivingAtmosphere({ mode, status, pulse, reduced, whirlpool }: Props) {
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

  if (whirlpool) return (
    <div className="whirlpool-sky" ref={layer}>
      <picture>
        <source media="(max-width: 900px)" srcSet={whirlpool.mobile} />
        <img src={whirlpool.image} className="w-full" alt="" />
      </picture>
      {!reduced && (
        <div className="whirlpool-lights absolute inset-0 mix-blend-screen">
          <i className="left-[23.4%] top-[41%] stacked:left-[52.4%] stacked:top-[58.7%]" />
          <i className="left-[3.5%] top-[63.5%] stacked:left-[22.3%] stacked:top-[48.8%]" />
          <i className="left-[17.5%] top-[81%] stacked:left-[47%] stacked:top-[74%]" />
        </div>
      )}
    </div>
  )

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
