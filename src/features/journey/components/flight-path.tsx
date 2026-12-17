import { Rocket } from 'lucide-react'
import type { JourneyState } from '../store/model'

export function FlightPath({ journey, total }: { journey: JourneyState; total: number }) {
  const { currentPlanet, journeyStartedAtSession, sessionsPerTravel } = journey
  const percent = 100 * (total - journeyStartedAtSession) / sessionsPerTravel
  return (
    <span className="flight-path" aria-hidden="true">
      <i key={currentPlanet + journeyStartedAtSession} style={{ width: `${percent}%` }}>
        <Rocket size={15} />
      </i>
    </span>
  )
}
