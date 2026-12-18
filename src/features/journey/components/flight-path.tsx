import { Rocket } from 'lucide-react'
import type { JourneyState } from '../store/model'

export function FlightPath({ journey, total }: { journey: JourneyState; total: number }) {
  const { currentPlanet, journeyStartedAtSession, sessionsPerTravel } = journey
  const percent = 100 * (total - journeyStartedAtSession) / sessionsPerTravel
  return (
    <span className="flight-path mx-[9px] flex w-[clamp(86px,10vw,154px)] items-center border-b border-dashed border-muted" aria-hidden="true">
      <i className="relative h-0.5 bg-accent transition-[width] duration-1000" key={currentPlanet + journeyStartedAtSession} style={{ width: `${percent}%` }}>
        <Rocket className="
          absolute -top-1.5 -right-2 rotate-45 animate-[cruise_3s_ease-in-out_alternate_infinite]
          text-accent drop-shadow-[-2px_2px_3px_var(--accent)]
        " size={15} />
      </i>
    </span>
  )
}
