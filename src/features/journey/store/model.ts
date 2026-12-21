import { natural } from '@/lib/values'
import { defaultPresets, presetIds, type ColorPresetId } from '../colors'

export const planets = ['earth', 'moon', 'mars', 'jupiter', 'saturn', 'nebula', 'crescent', 'butterfly', 'whirlpool'] as const
export type PlanetId = (typeof planets)[number]

export interface TravelPlan {
  autoJourney: boolean
  route: PlanetId[]
  sessionsPerTravel: number
}

export interface JourneyState extends TravelPlan {
  currentPlanet: PlanetId
  journeyStartedAtSession: number
  colorOverrides: Partial<Record<PlanetId, ColorPresetId>>
}

function restorePlanet(id: PlanetId | 'black-hole') {
  return id === 'black-hole' ? 'nebula' : id
}

function validRoute(route: PlanetId[] | undefined): route is PlanetId[] {
  return Array.isArray(route) && route.length >= 2 && route.length <= planets.length &&
    new Set(route).size === route.length && route.every((id) => planets.includes(id))
}

export function restoreJourney(data: Partial<JourneyState> | undefined, total: number): JourneyState {
  const stops = Array.isArray(data?.route) ? data.route.map(restorePlanet) : undefined
  const route = validRoute(stops) ? stops : null
  const current = restorePlanet(data?.currentPlanet ?? 'earth')
  const interval = data?.sessionsPerTravel
  const start = data?.journeyStartedAtSession
  const sessionsPerTravel = interval && Number.isInteger(interval) && interval >= 1 && interval <= 12
    ? interval : 2
  const autoJourney = data?.autoJourney === true && !!route
  const colorOverrides: JourneyState['colorOverrides'] = {}
  for (const id of planets) {
    const preset = data?.colorOverrides?.[id]
    if (preset && presetIds.includes(preset) && preset !== defaultPresets[id]) colorOverrides[id] = preset
  }
  return {
    currentPlanet: planets.includes(current) ? current : 'earth',
    colorOverrides,
    autoJourney,
    route: route ?? [...planets],
    sessionsPerTravel,
    journeyStartedAtSession: autoJourney && start !== undefined && natural(start) &&
      start <= total && total - start < sessionsPerTravel ? start : total,
  }
}

export function nextPlanet({ currentPlanet, route }: JourneyState) {
  // A manual destination outside the route rejoins at the first stop.
  return route[(route.indexOf(currentPlanet) + 1) % route.length]
}

export function applyTravelPlan(journey: JourneyState, plan: TravelPlan, total: number) {
  if (
    journey.autoJourney === plan.autoJourney &&
    journey.sessionsPerTravel === plan.sessionsPerTravel &&
    journey.route.join() === plan.route.join()
  ) return journey
  return restoreJourney({ ...journey, ...plan, journeyStartedAtSession: total }, total)
}

export function advanceJourney(journey: JourneyState, total: number): JourneyState {
  if (!journey.autoJourney || total - journey.journeyStartedAtSession < journey.sessionsPerTravel) {
    return journey
  }
  return { ...journey, currentPlanet: nextPlanet(journey), journeyStartedAtSession: total }
}
