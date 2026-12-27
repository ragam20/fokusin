import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { PlanetId } from '@/features/journey/store/model'
import type { TimerState } from '@/features/timer/utils/engine'
import './space-events.css'

const gaps = {
  idle: [45, 90],
  focus: [180, 360],
  shortBreak: [30, 60],
  longBreak: [20, 45],
} as const

const events = [
  { kind: 'ship', weight: 25, duration: [8, 15] },
  { kind: 'shower', weight: 20, duration: [4, 8] },
  { kind: 'flare', weight: 12, duration: [8, 14] },
  { kind: 'station', weight: 12, duration: [30, 45] },
  { kind: 'ufo', weight: 9, duration: [10, 16] },
  { kind: 'eclipse', weight: 5, duration: [25, 40] },
] as const

type Kind = (typeof events)[number]['kind']
type Props = Pick<TimerState, 'mode' | 'status'> & { planet: PlanetId; traveling: boolean }
type SkyEvent = {
  kind: Kind
  seconds: number
  top: number
  reverse: boolean
  near: boolean
  upper: boolean
  meteors: number[]
}

function between(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function flightPath(near = false) {
  return { top: near ? between(7, 21) : between(10, 24), reverse: Math.random() < 0.5 }
}

function chooseEvent(planet: PlanetId, previous?: Kind): SkyEvent {
  const sun = planet === 'earth' || planet === 'mars'
  const near = sun || planet === 'moon' || planet === 'jupiter' || planet === 'saturn'
  const choices = events.filter(({ kind }) =>
    kind !== previous && (sun || (kind !== 'flare' && kind !== 'eclipse')))
  let roll = Math.random() * choices.reduce((sum, item) => sum + item.weight, 0)
  const { kind, duration } = choices.find((item) => (roll -= item.weight) < 0) ?? choices[0]
  const mobile = window.matchMedia('(max-width: 600px)').matches
  const count = kind === 'shower' ? Math.floor(mobile ? between(3, 6) : between(5, 10)) : 0
  return {
    kind, seconds: between(duration[0], duration[1]), ...flightPath(near),
    near, upper: kind === 'ship' && Math.random() < (near ? 0.65 : 0.5),
    meteors: Array.from({ length: count }, () => between(18, 100)),
  }
}

export function SpaceEvents({ planet, mode, status, traveling }: Props) {
  const [event, setEvent] = useState<SkyEvent | null>(null)
  const [satellite, setSatellite] = useState<ReturnType<typeof flightPath> | null>(null)
  const previous = useRef<Kind>(undefined)
  const cadence = status === 'running' ? mode : status

  useEffect(() => {
    let handle: number
    let satelliteTimer: number
    function stop() {
      clearTimeout(handle)
      clearInterval(satelliteTimer)
    }
    function restart() {
      stop()
      setEvent(null)
      setSatellite(null)
      if (document.hidden || traveling || cadence === 'paused') return
      satelliteTimer = window.setInterval(() => setSatellite(flightPath()), 15_000)

      const [min, max] = gaps[cadence]
      function schedule() {
        handle = window.setTimeout(() => {
          if (document.hidden) return
          const next = chooseEvent(planet, previous.current)
          previous.current = next.kind
          setEvent(next)
          handle = window.setTimeout(() => {
            setEvent(null)
            schedule()
          }, next.seconds * 1000)
        }, between(min, max) * 1000)
      }
      schedule()
    }
    restart()
    document.addEventListener('visibilitychange', restart)
    return () => {
      document.removeEventListener('visibilitychange', restart)
      stop()
    }
  }, [cadence, planet, traveling])

  if (traveling || status === 'paused') return null
  return (
    <>
      {satellite && (
        <div className="pointer-events-none absolute inset-0 overflow-clip" style={{ scale: satellite.reverse ? '-1 1' : '1' }}>
          <div className="flyby flyby-satellite" style={{ animationDuration: '12s', top: satellite.top + '%' }}
            onAnimationEnd={() => setSatellite(null)} />
        </div>
      )}
      {event && <RandomEvent planet={planet} event={event} />}
    </>
  )
}

function RandomEvent({ planet, event }: { planet: PlanetId; event: SkyEvent }) {
  const { kind, seconds, top, reverse, meteors } = event
  const duration = { animationDuration: seconds + 's' }
  if (kind === 'flare' || kind === 'eclipse') {
    return (
      <div className="space-weather" data-planet={planet}>
        <div className={`sun-event sun-${kind}`} style={duration} />
      </div>
    )
  }
  return (
    <div className="pointer-events-none absolute inset-0 overflow-clip" style={{ scale: reverse ? '-1 1' : '1' }}>
      {kind === 'shower' ? meteors.map((x, i) => (
        <i key={i} className="meteor shower-trail" style={{
          left: x + '%', top: (i * 13 % 32) + '%',
          animationDelay: (seconds - 1.4) * i / (meteors.length - 1) + 's',
        }} />
      )) : (
        <div className={`flyby flyby-${kind}`} data-near={event.near} data-upper={event.upper}
          style={{ ...duration, '--entry': top + '%' } as CSSProperties} />
      )}
    </div>
  )
}
