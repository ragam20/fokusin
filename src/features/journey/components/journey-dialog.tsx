import { useState } from 'react'
import { Tabs } from 'radix-ui'
import { Check, ChevronDown, CircleCheck, Orbit } from 'lucide-react'
import { travelTo, useStore } from '@/app/store'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { nextPlanet, planets } from '../store/model'
import { FlightPath } from './flight-path'
import { destinations } from '../destinations'
import { RouteEditor } from './route-editor'
import { ColorEditor } from './color-editor'
import './journey.css'

const tab = `border-b-2 border-transparent py-3 text-[14px] font-[550] text-quiet data-[state=active]:border-current
  data-[state=active]:text-accent`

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
      <DialogTrigger className="
        flex min-h-11 items-center gap-2.5 rounded-full border border-line bg-[#091427cf] px-[15px]
        text-[14px] font-[550] hover:border-accent small-screen:gap-[7px] small-screen:px-2.5
        small-screen:text-[13px] narrow:px-[7px] small-screen:[&_.flight-path]:hidden
      " aria-label={`Space Journey: ${label}`} title="Space Journey">
        <i className={`world ${currentPlanet} ${autoJourney ? "small-screen:hidden" : ""}`} aria-hidden="true" />
        {autoJourney ? (
          <>
            <FlightPath journey={journey} total={total} />
            <i className={`world narrow:hidden ${next}`} aria-hidden="true" />
            <span>{target.name}</span>
            <span className="font-mono text-[13px] text-accent">{progress}</span>
          </>
        ) : current.name}
        <ChevronDown className="text-quiet narrow:hidden" size={15} />
      </DialogTrigger>
      <DialogContent className="
        w-[min(94vw,706px)]! p-[26px]! [scrollbar-width:thin] [scrollbar-color:#355474_transparent]
        small-screen:p-[18px_14px]! small-screen:[&>button]:top-2.5 small-screen:[&>button]:right-2.5
      " closeLabel="Close Space Journey">
        <DialogTitle><Orbit className="text-accent" size={24} /> Space Journey</DialogTitle>
        <Tabs.Root defaultValue="destinations">
          <Tabs.List className="mt-[15px] mb-[18px] flex items-center gap-[22px] border-b border-line phone:justify-between phone:gap-2" aria-label="Journey controls">
            <Tabs.Trigger className={tab} value="destinations">Destinations</Tabs.Trigger>
            <Tabs.Trigger className={tab} value="route">Auto Journey</Tabs.Trigger>
            <Tabs.Trigger className={tab} value="colors">Colors</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="destinations" className="grid grid-cols-2 gap-3 data-[state=inactive]:hidden small-screen:gap-[9px]">
            {planets.map((id) => {
              const item = destinations[id]
              const active = id === currentPlanet
              return (
                <button
                  key={id}
                  className="
                    group relative isolate last:odd:col-span-full min-h-[clamp(116px,17svh,162px)] items-end justify-between
                    gap-[5px] overflow-hidden rounded-[15px] border border-[#b1d3ff38] bg-base p-[15px]
                    hover:border-accent disabled:cursor-inherit disabled:border-accent
                    before:absolute before:inset-0 before:-z-10
                    before:bg-[linear-gradient(transparent_24%,#0309144d_52%,#030914f2)]
                    small-screen:min-h-[122px] small-screen:flex-col-reverse small-screen:items-start
                    small-screen:p-2.5
                  "
                  data-destination={id}
                  aria-current={active}
                  disabled={active}
                  onClick={() => {
                    void travelTo(id)
                    setOpen(false)
                  }}
                >
                  <img className="
                    absolute inset-0 -z-20 size-full object-cover object-[center_64%] transition-transform
                    duration-400 group-enabled:group-hover:scale-106
                    group-data-[destination=moon]:object-[left_52%] group-data-[destination=mars]:h-[86%]
                    group-data-[destination=mars]:object-left-bottom
                    group-data-[destination=mars]:[mask-image:linear-gradient(black_78%,transparent)]
                    group-data-[destination=whirlpool]:object-[center_44%]
                    small-screen:group-data-[destination=mars]:h-[81%]
                  " src={item.thumb} alt="" />
                  <span className="text-left text-[12px] leading-[1.5] text-[#d1deea] small-screen:text-[11px]">
                    <strong className="
                      block font-heading text-[20px] leading-[normal] font-[650] text-white
                      [text-shadow:0_1px_6px_#000] small-screen:text-[17px]
                    ">{'galleryName' in item ? item.galleryName : item.name}</strong>
                    {item.title}
                  </span>
                  <span className="
                    flex items-center gap-1 rounded-full border border-[#ffffff38] bg-[#061125cf] px-2.5
                    py-[7px] text-[12px] font-[550] group-disabled:border-current group-disabled:text-accent
                    small-screen:self-end small-screen:px-2 small-screen:py-[5px] small-screen:text-[11px]
                  ">
                    {active ? <><Check size={14} /> Current</> : 'Travel here'}
                  </span>
                </button>
              )
            })}
          </Tabs.Content>
          <Tabs.Content className="data-[state=inactive]:hidden" value="route" forceMount>
            <RouteEditor journey={journey} total={total} close={() => setOpen(false)} />
          </Tabs.Content>
          <Tabs.Content value="colors">
            <ColorEditor journey={journey} />
          </Tabs.Content>
        </Tabs.Root>
        <p className="mt-[18px] flex items-center justify-center gap-2.5 text-[13px]">
          <CircleCheck className="text-success" size={16} />
          {total} focus {total === 1 ? 'session' : 'sessions'} completed
        </p>
      </DialogContent>
    </Dialog>
  )
}
