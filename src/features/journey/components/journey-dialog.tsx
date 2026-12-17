import { useState } from 'react'
import { Tabs } from 'radix-ui'
import { Check, ChevronDown, CircleCheck, Orbit } from 'lucide-react'
import { travelTo, useStore } from '@/app/store'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { nextPlanet, planets } from '../store/model'
import { FlightPath } from './flight-path'
import { destinations } from '../destinations'
import { RouteEditor } from './route-editor'
import './journey.css'

export function JourneyDialog() {
  const [open, setOpen] = useState(false)
  const journey = useStore((s) => s.journey)
  const total = useStore((s) => s.timer.completedFocusSessions)
  const { currentPlanet, autoJourney, sessionsPerTravel } = journey
  const next = nextPlanet(journey)
  const count = total - journey.journeyStartedAtSession
  const current = destinations[currentPlanet]
  const target = destinations[next]
  const progress = `${count}/${sessionsPerTravel}`
  const label = autoJourney
    ? `${current.name} to ${target.name}, ${progress} focus sessions` : current.name

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="journey-trigger" aria-label={`Space Journey: ${label}`} title="Space Journey">
        <i className={`world ${currentPlanet}`} aria-hidden="true" />
        {autoJourney ? (
          <>
            <FlightPath journey={journey} total={total} />
            <i className={`world next-world ${next}`} aria-hidden="true" />
            <span className="flight-label">{target.name}</span>
            <span className="flight-count">{progress}</span>
          </>
        ) : current.name}
        <ChevronDown size={15} />
      </DialogTrigger>
      <DialogContent className="journey-dialog" closeLabel="Close Space Journey">
        <DialogTitle><Orbit size={24} /> Space Journey</DialogTitle>
        <Tabs.Root defaultValue="destinations">
          <Tabs.List className="journey-tabs" aria-label="Journey controls">
            <Tabs.Trigger value="destinations">Destinations</Tabs.Trigger>
            <Tabs.Trigger value="route">Auto Journey</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="destinations" className="destinations">
            {planets.map((id) => {
              const item = destinations[id]
              const active = id === currentPlanet
              return (
                <button
                  key={id}
                  className="destination"
                  data-destination={id}
                  aria-current={active}
                  disabled={active}
                  onClick={() => {
                    void travelTo(id)
                    setOpen(false)
                  }}
                >
                  <img src={item.thumb} alt="" />
                  <span className="destination-name">
                    <strong>{item.name}</strong>
                    {item.title}
                  </span>
                  <span className="travel-action">
                    {active ? <><Check size={14} /> Current</> : 'Travel here'}
                  </span>
                </button>
              )
            })}
          </Tabs.Content>
          <Tabs.Content value="route" forceMount>
            <RouteEditor journey={journey} total={total} close={() => setOpen(false)} />
          </Tabs.Content>
        </Tabs.Root>
        <p className="journey-total">
          <CircleCheck size={16} />
          {total} focus {total === 1 ? 'session' : 'sessions'} completed
        </p>
      </DialogContent>
    </Dialog>
  )
}
