import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { restoreBackground, useStore } from '@/app/store'
import { LivingAtmosphere } from '@/features/visualization/components/living-atmosphere'
import { ShootingStars } from '@/features/visualization/components/shooting-stars'
import { destinations } from '../destinations'
import { nextPlanet, type PlanetId } from '../store/model'
import './journey-sky.css'

export function JourneySky({ pulse, reduced }: { pulse: number; reduced: boolean }) {
  const { mode, status } = useStore((s) => s.timer)
  const journey = useStore((s) => s.journey)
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
      image.src = destinations[upcoming].image
    }
  }, [upcoming])

  useEffect(() => {
    if (loaded.current === planet) return
    let cancelled = false
    const image = new Image()
    image.src = destinations[planet].image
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
  return (
    <>
      <div className="sky" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div
            key={shown}
            className="planet-scene"
            data-planet={shown}
            style={{ backgroundImage: `url("${destinations[shown].image}")` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: flying ? 0.45 : 0, duration: flying ? 0.85 : 0.2 } }}
            exit={{ opacity: 0, transition: { delay: reduced ? 0 : 0.8, duration: 0.25 } }}
          >
            <LivingAtmosphere {...{ mode, status, pulse, reduced }} />
          </motion.div>
        </AnimatePresence>
        {!reduced && <ShootingStars mode={mode} status={status} pulse={pulse} />}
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
      <div role="status" className="arrival-status">
        {error ? <div>{error}</div> : arrival && (
          <motion.div key={arrival} initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 1.2 }}>
            <i className={`world ${arrival}`} aria-hidden="true" />
            <div>
              Arrived at {destinations[arrival].name}
              <small>{destinations[arrival].title}</small>
            </div>
          </motion.div>
        )}
      </div>
    </>
  )
}
