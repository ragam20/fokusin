import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { restoreBackground, useStore } from '@/app/store'
import { LivingAtmosphere } from '@/features/visualization/components/living-atmosphere'
import { ShootingStars } from '@/features/visualization/components/shooting-stars'
import { SpaceEvents } from '@/features/visualization/components/space-events'
import { destinations } from '../destinations'
import { nextPlanet, type PlanetId } from '../store/model'
import './journey-sky.css'

const Nebula = lazy(() => import('@/features/visualization/components/nebula')
  .catch(() => ({ default: () => <></> })))

function background(id: PlanetId) {
  const destination = destinations[id]
  return 'mobile' in destination && window.innerWidth <= 900 ? destination.mobile : destination.image
}

export function JourneySky({ pulse, reduced }: { pulse: number; reduced: boolean }) {
  const { mode, status } = useStore((s) => s.timer)
  const journey = useStore((s) => s.journey)
  const spaceEvents = useStore((s) => s.settings.spaceEvents)
  const three = useStore((s) => s.settings.three)
  const planet = journey.currentPlanet
  const upcoming = journey.autoJourney ? nextPlanet(journey) : null
  const loaded = useRef<PlanetId | null>(null)
  const [shown, setShown] = useState(planet)
  const [arrival, setArrival] = useState<PlanetId | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (upcoming) {
      const image = new Image()
      image.fetchPriority = 'low'
      image.src = background(upcoming)
    }
  }, [upcoming])

  useEffect(() => {
    if (loaded.current === planet) return
    let cancelled = false
    const image = new Image()
    image.src = background(planet)
    image.decode().then(() => {
      if (cancelled) return
      loaded.current = planet
      setShown(planet)
      setError('')
      setArrival(useStore.getState().animateTravel && !document.hidden ? planet : null)
    }).catch(() => {
      if (cancelled) return
      setError(`Could not load ${destinations[planet].name}. Please try again.`)
      const fallback = loaded.current ?? 'earth'
      if (fallback !== planet) void restoreBackground(planet, fallback)
    })
    return () => { cancelled = true }
  }, [planet])

  useEffect(() => {
    if (!arrival && !error) return
    const clear = () => {
      setArrival(null)
      setError('')
    }
    const handle = window.setTimeout(clear, error ? 5000 : 3700)
    document.addEventListener('visibilitychange', clear)
    return () => {
      clearTimeout(handle)
      document.removeEventListener('visibilitychange', clear)
    }
  }, [arrival, error])

  const flying = arrival === shown && !reduced && !error
  const whirlpool = shown === 'whirlpool' ? destinations[shown] : undefined
  return (
    <>
      <div className="
        pointer-events-none fixed inset-0 -z-10 overflow-clip bg-base transition-opacity duration-700
        [--planet-width:100%] [--planet-height:106%] [--planet-anchor:0%]
        group-data-[status=paused]/app:opacity-[.68] stacked:absolute
        stacked:h-[calc(min(970px,88vw+434px)+var(--video-offset,0px))] stacked:[--planet-width:max(100%,960px)]
        stacked:[--planet-height:100%] stacked:[--planet-anchor:17%]
        stacked:[mask-image:linear-gradient(black_84%,transparent)]
      " aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div
            key={shown}
            className="planet-scene absolute inset-0 isolate bg-no-repeat transition-[filter] duration-[1.8s] ease-[ease]"
            data-planet={shown}
            style={whirlpool ? undefined : { backgroundImage: `url("${background(shown)}")` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: flying ? 0.45 : 0, duration: flying ? 0.85 : 0.2 } }}
            exit={{ opacity: 0, transition: { delay: reduced ? 0 : 0.8, duration: 0.25 } }}
          >
            {shown === 'nebula' || shown === 'crescent' || shown === 'butterfly' ? (
              three && !reduced && <Suspense fallback={null}>
                <Nebula variant={shown} mode={mode} status={status} pulse={pulse} />
              </Suspense>
            ) : <LivingAtmosphere {...{ mode, status, pulse, reduced, whirlpool }} />}
          </motion.div>
        </AnimatePresence>
        {!reduced && <ShootingStars mode={mode} status={status} pulse={pulse} />}
        {!reduced && spaceEvents && (
          <SpaceEvents planet={shown} mode={mode} status={status} traveling={flying || planet !== shown} />
        )}
        {flying && (
          <div className="warp" key={shown}>
            {Array.from({ length: 64 }, (_, i) => (
              <i key={i} style={{
                rotate: `${i * 137.5}deg`,
                animationDelay: `${0.22 + (i % 9) * 0.055}s`,
              }} />
            ))}
          </div>
        )}
      </div>
      <div role="status" className="
        pointer-events-none fixed bottom-[22px] left-1/2 z-[32] -translate-x-1/2 [&>div]:flex [&>div]:w-max
        [&>div]:max-w-[90vw] [&>div]:items-center [&>div]:gap-3 [&>div]:rounded-[18px] [&>div]:border
        [&>div]:border-line [&>div]:bg-[#081325ef] [&>div]:px-5 [&>div]:py-3
        [&>div]:shadow-[0_6px_36px_#04091866]
      ">
        {error ? <div>{error}</div> : arrival && (
          <motion.div key={arrival} initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 1.2 }}>
            <i className={`world ${arrival}`} aria-hidden="true" />
            <div>
              Arrived at {destinations[arrival].name}
              <small className="mt-[3px] mb-0 font-sans">{destinations[arrival].title}</small>
            </div>
          </motion.div>
        )}
      </div>
    </>
  )
}
