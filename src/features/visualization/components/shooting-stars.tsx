import { useEffect, useRef } from 'react'
import type { TimerState } from '@/features/timer/utils/engine'

type Props = Pick<TimerState, 'mode' | 'status'> & { pulse: number }

const intervals = {
  idle: [6, 12],
  paused: [10, 18],
  focus: [15, 30],
  shortBreak: [4, 8],
  longBreak: [3, 7],
}

function random(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function shoot(star: HTMLElement, delay = 0) {
  const angle = random(16, 34)
  const length = random(7, 14)
  const distance = random(22, 39)
  star.style.left = random(34, 103) + '%'
  star.style.top = random(1, 34) + '%'
  star.style.width = `clamp(64px, ${length}vw, 190px)`
  const direction = `rotate(-${angle}deg)`
  star.animate(
    [
      { transform: direction, opacity: 0 },
      { opacity: 1, offset: 0.18 },
      { opacity: 0.85, offset: 0.55 },
      { transform: `${direction} translateX(-${distance}vmin)`, opacity: 0 },
    ],
    { delay, duration: random(850, 1450), easing: 'ease-out' },
  )
}

export function ShootingStars({ mode, status, pulse }: Props) {
  const sky = useRef<HTMLDivElement>(null)
  const lastPulse = useRef(pulse)
  const cadence = status === 'paused' || (status === 'idle' && mode === 'focus') ? status : mode

  useEffect(() => {
    const layer = sky.current
    if (!layer) return
    const stars = layer.querySelectorAll<HTMLElement>('.meteor')
    const [min, max] = intervals[cadence]
    let timeout: number
    const stop = () => {
      clearTimeout(timeout)
      stars.forEach((star) => star.getAnimations().forEach((animation) => animation.cancel()))
    }
    const schedule = () => {
      if (document.hidden) return
      const mobile = window.matchMedia('(max-width: 600px)').matches
      timeout = window.setTimeout(() => {
        shoot(stars[0])
        schedule()
      }, random(min, max) * (mobile ? 1500 : 1000))
    }
    const visibility = () => {
      layer.hidden = document.hidden
      if (document.hidden) stop()
      else schedule()
    }
    if (pulse !== lastPulse.current && !document.hidden) {
      stars.forEach((star, i) => shoot(star, i * 320))
    }
    lastPulse.current = pulse
    schedule()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      stop()
    }
  }, [cadence, pulse])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [@media(max-width:600px)]:opacity-70" ref={sky}>
      {Array.from({ length: 24 }, (_, i) => (
        <i key={i} className="twinkle" style={{
          left: (i * 37 + 4) % 99 + '%',
          top: (i * 17 + 3) % 72 + '%',
          animationDuration: 3 + (i % 5) + 's',
          animationDelay: -i * 1.7 + 's',
        }} />
      ))}
      <i className="meteor" />
      <i className="meteor" />
      <i className="meteor" />
    </div>
  )
}
