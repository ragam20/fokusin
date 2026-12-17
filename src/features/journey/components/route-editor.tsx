import { useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { ArrowDown, ArrowUp, GripVertical, Minus, Plus, Repeat2, X } from 'lucide-react'
import { saveTravelPlan } from '@/app/store'
import { Switch } from '@/components/ui/switch'
import { FlightPath } from './flight-path'
import { destinations } from '../destinations'
import { applyTravelPlan, nextPlanet, planets, type JourneyState, type PlanetId } from '../store/model'

interface StopProps {
  id: PlanetId
  index: number
  route: PlanetId[]
  onChange: (route: PlanetId[]) => void
}

function Stop({ id, index, route, onChange }: StopProps) {
  const controls = useDragControls()
  const { name } = destinations[id]
  function move(to: number) {
    const result = route.slice()
    result.splice(index, 1)
    result.splice(to, 0, id)
    onChange(result)
  }

  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} className="journey-stop">
      <span className="handle" onPointerDown={(e) => controls.start(e)} aria-hidden="true">
        <GripVertical size={18} />
      </span>
      <i className={`world ${id}`} aria-hidden="true" />
      <strong>{name}</strong>
      <button disabled={!index} onClick={() => move(index - 1)} aria-label={`Move ${name} up`}>
        <ArrowUp size={16} />
      </button>
      <button disabled={index === route.length - 1} onClick={() => move(index + 1)} aria-label={`Move ${name} down`}>
        <ArrowDown size={16} />
      </button>
      <button disabled={route.length <= 2} onClick={() => onChange(route.filter((p) => p !== id))}
        aria-label={`Remove ${name}`}>
        <X size={16} />
      </button>
    </Reorder.Item>
  )
}

interface EditorProps {
  journey: JourneyState
  total: number
  close: () => void
}

export function RouteEditor({ journey, total, close }: EditorProps) {
  const [enabled, setEnabled] = useState(journey.autoJourney)
  const [route, setRoute] = useState(journey.route)
  const [interval, setIntervalSize] = useState(journey.sessionsPerTravel)
  const plan = { autoJourney: enabled, sessionsPerTravel: interval, route }
  const preview = applyTravelPlan(journey, plan, total)
  const next = nextPlanet(preview)
  const completed = total - preview.journeyStartedAtSession
  const remaining = interval - completed
  const available = planets.filter((id) => !route.includes(id))

  return (
    <div className="route-editor">
      <div className="route-control">
        <label htmlFor="auto-journey">Auto Journey</label>
        <Switch id="auto-journey" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <div className="route-control">
        <span>Focus sessions per stop</span>
        <div className="stepper">
          <button aria-label="Fewer sessions" disabled={interval <= 1}
            onClick={() => setIntervalSize(interval - 1)}><Minus size={16} /></button>
          <output>{interval}</output>
          <button aria-label="More sessions" disabled={interval >= 12}
            onClick={() => setIntervalSize(interval + 1)}><Plus size={16} /></button>
        </div>
      </div>
      <div className="route-heading">
        <h3>Your route</h3>
        <span><Repeat2 size={16} /> Returns to {destinations[route[0]].name}</span>
      </div>
      <Reorder.Group axis="y" values={route} onReorder={setRoute} className="stops" aria-label="Travel order">
        {route.map((id, index) => <Stop key={id} {...{ id, index, route }} onChange={setRoute} />)}
      </Reorder.Group>
      {available.length > 0 && (
        <div className="add-stops">
          {available.map((id) => (
            <button key={id} onClick={() => setRoute([...route, id])}>
              <Plus size={14} /> Add {destinations[id].name}
            </button>
          ))}
        </div>
      )}
      {enabled ? (
        <div className="route-preview" aria-live="polite">
          <div>
            <i className={`world ${journey.currentPlanet}`} aria-hidden="true" />
            {destinations[journey.currentPlanet].name}
            <FlightPath journey={preview} total={total} />
            <i className={`world ${next}`} aria-hidden="true" />
            {destinations[next].name}
          </div>
          <p>
            {remaining} focus {remaining === 1 ? 'session' : 'sessions'} to {destinations[next].name}.
            {journey.autoJourney && preview !== journey && total > journey.journeyStartedAtSession &&
              ' Saving will reset progress toward this stop.'}
          </p>
        </div>
      ) : <p>Turn on Auto Journey to travel after completed focus sessions.</p>}
      <div className="route-actions">
        <button className="settings" onClick={close}>Cancel</button>
        <button className="primary" onClick={() => {
          void saveTravelPlan(plan)
          close()
        }}>Save changes</button>
      </div>
    </div>
  )
}
