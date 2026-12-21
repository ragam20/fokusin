import { Check, LayoutGrid } from 'lucide-react'
import { setTimerView, useStore } from '@/app/store'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { headerButton } from '@/components/ui/styles'
import { destinations } from '@/features/journey/destinations'
import { timerViews, type TimerView } from '@/features/settings/store/model'
import { DigitalTimer } from './digital-timer'

const labels = { full: 'Full', compact: 'Compact', timerOnly: 'Timer only', flip: 'Flip' }

function Preview({ view }: { view: TimerView }) {
  if (view === 'timerOnly' || view === 'flip') {
    return <DigitalTimer display="25:00" progress={0.76} flip={view === 'flip'} reduced />
  }
  const compact = view === 'compact'
  return (
    <span className={`relative grid aspect-square place-items-center rounded-full text-accent
      ${compact ? 'w-[35%] bg-[#06122580] backdrop-blur-[4px]' : 'w-[48%] bg-[#061225]'}`}>
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full overflow-visible" stroke="currentColor" fill="none">
        {(compact ? [-27, 207] : [-21]).map(angle => (
          <g key={angle} transform={`rotate(${angle})`}>
            <ellipse rx="69" ry={compact ? 35 : 24} opacity=".5" />
            <circle cx="69" r="2" fill="white" />
          </g>
        ))}
        <circle r="49" opacity=".6" strokeDasharray="1 3" strokeWidth={compact ? 1 : 3} />
        {!compact && <circle r="44" strokeWidth="2" strokeDasharray="18 5" opacity=".65" />}
        <circle r={compact ? 44 : 39} strokeWidth="2" className="glow" />
      </svg>
      <span className="relative font-mono text-[9cqw] font-medium tracking-[-.07em] text-white">25:00</span>
    </span>
  )
}

export function TimerViewDialog() {
  const view = useStore(s => s.settings.timerView)
  const planet = useStore(s => s.journey.currentPlanet)
  return (
    <Dialog>
      <DialogTrigger className={headerButton} aria-label="View" title="Timer View">
        <LayoutGrid size={18} />
        <span>View</span>
      </DialogTrigger>
      <DialogContent className="w-[min(94vw,620px)]! phone:p-3.5! phone:[&>button]:top-2 phone:[&>button]:right-2"
        closeLabel="Close Timer View">
        <DialogTitle><LayoutGrid className="text-accent" size={23} /> Timer View</DialogTitle>
        <div className="mt-5 grid grid-cols-2 gap-3 phone:gap-2">
          {timerViews.map(id => (
            <DialogClose key={id} asChild>
              <button aria-pressed={view === id} onClick={() => void setTimerView(id)} className="
                min-w-0 flex-col gap-0 overflow-hidden rounded-2xl border border-[#b1d3ff38] bg-[#071122]
                hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent/10 aria-pressed:text-accent
                aria-pressed:shadow-[0_0_16px_color-mix(in_srgb,var(--accent)_18%,transparent)]
              ">
                <span aria-hidden="true" className="
                  grid aspect-[1.8] w-full place-items-center bg-cover bg-center [container-type:inline-size] phone:aspect-[1.3]
                " style={{ backgroundImage: `linear-gradient(#03091433, #03091477), url("${destinations[planet].thumb}")` }}>
                  <Preview view={id} />
                </span>
                <span className="flex w-full items-center justify-between border-t border-line px-4 py-3 font-heading
                  text-[17px] font-semibold phone:px-2.5 phone:py-2.5 phone:text-[14px]">
                  {labels[id]}
                  {view === id && <Check size={18} aria-hidden="true" />}
                </span>
              </button>
            </DialogClose>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
