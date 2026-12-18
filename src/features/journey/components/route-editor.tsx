import { primaryButton, secondaryButton } from '@/components/ui/styles'
import { useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { ArrowDown, ArrowUp, GripVertical, Minus, Plus, Repeat2, X } from 'lucide-react'
import { saveTravelPlan } from '@/app/store'
import { Switch } from '@/components/ui/switch'
import { FlightPath } from './flight-path'
import { destinations } from '../destinations'
import { applyTravelPlan, nextPlanet, planets, type JourneyState, type PlanetId } from '../store/model'

const control = `inline-grid size-9 place-items-center rounded-lg text-quiet disabled:cursor-not-allowed
  disabled:bg-transparent disabled:opacity-[.32] small-screen:h-[42px]`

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
    <Reorder.Item value={id} dragListener={false} dragControls={controls} className="
      relative mb-[7px] flex items-center gap-1 rounded-[13px] border border-line bg-[#0e1e33] py-[5px] pr-2
      small-screen:gap-0 small-screen:pr-[3px]
    ">
      <span className={`${control} cursor-grab touch-none active:cursor-grabbing`} onPointerDown={(e) => controls.start(e)} aria-hidden="true">
        <GripVertical size={18} />
      </span>
      <i className={`world ${id}`} aria-hidden="true" />
      <strong className="mr-auto ml-[7px] text-[14px] font-medium">{name}</strong>
      <button className={control} disabled={!index} onClick={() => move(index - 1)} aria-label={`Move ${name} up`}>
        <ArrowUp size={16} />
      </button>
      <button className={control} disabled={index === route.length - 1} onClick={() => move(index + 1)} aria-label={`Move ${name} down`}>
        <ArrowDown size={16} />
      </button>
      <button className={control} disabled={route.length <= 2} onClick={() => onChange(route.filter((p) => p !== id))}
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
    <div>
      <div className="flex min-h-11 items-center justify-between gap-2.5 small-screen:text-[14px]">
        <label className="flex min-h-12 items-center text-[14px]" htmlFor="auto-journey">Auto Journey</label>
        <Switch id="auto-journey" checked={enabled} onCheckedChange={setEnabled} />
      </div>
      <div className="flex min-h-11 items-center justify-between gap-2.5 small-screen:text-[14px]">
        <span>Focus sessions per stop</span>
        <div className="flex items-center gap-2.5 small-screen:gap-[5px]">
          <button className={`${control} border border-line`} aria-label="Fewer sessions" disabled={interval <= 1}
            onClick={() => setIntervalSize(interval - 1)}><Minus size={16} /></button>
          <output className="w-[2ch] text-center font-mono">{interval}</output>
          <button className={`${control} border border-line`} aria-label="More sessions" disabled={interval >= 12}
            onClick={() => setIntervalSize(interval + 1)}><Plus size={16} /></button>
        </div>
      </div>
      <div className="mt-3 flex min-h-11 items-center justify-between gap-2.5">
        <h3 className="text-[17px]">Your route</h3>
        <span className="flex items-center gap-1.5 text-[13px] text-quiet"><Repeat2 size={16} /> Returns to {destinations[route[0]].name}</span>
      </div>
      <Reorder.Group axis="y" values={route} onReorder={setRoute} className="mt-1" aria-label="Travel order">
        {route.map((id, index) => <Stop key={id} {...{ id, index, route }} onChange={setRoute} />)}
      </Reorder.Group>
      {available.length > 0 && (
        <div className="my-2.5 flex flex-wrap items-center gap-2.5">
          {available.map((id) => (
            <button className="gap-[5px] rounded-lg p-2 text-[13px] text-accent" key={id} onClick={() => setRoute([...route, id])}>
              <Plus size={14} /> Add {destinations[id].name}
            </button>
          ))}
        </div>
      )}
      {enabled ? (
        <div className="[&_p]:text-[13px]" aria-live="polite">
          <div className="
            mt-4 flex items-center gap-[9px] font-heading text-[14px] font-[550] [&_.flight-path]:min-w-0
            [&_.flight-path]:flex-1
          ">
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
      <div className="mt-4 flex items-center justify-end gap-2.5">
        <button className={secondaryButton} onClick={close}>Cancel</button>
        <button className={primaryButton} onClick={() => {
          void saveTravelPlan(plan)
          close()
        }}>Save changes</button>
      </div>
    </div>
  )
}
