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
          <div className="whirlpool-disk"><span /></div>
          <i className="left-[11.2%] top-[57%] stacked:left-[12.9%] stacked:top-[74.1%]" />
          <i className="left-[17.4%] top-[56.2%] stacked:left-[26%] stacked:top-[72.9%]" />
          <i className="left-[68.7%] top-[45.2%] stacked:left-[70.9%] stacked:top-[70.2%]" />
          <i className="left-[23.1%] top-[24.6%] stacked:left-[19.9%] stacked:top-[62.9%]" />
          <i className="left-[60.1%] top-[75.9%] stacked:left-[86.5%] stacked:top-[76.1%]" />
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
