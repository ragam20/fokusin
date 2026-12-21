import { useState } from 'react'
import { Check, ChevronDown, Coffee, Crosshair, Moon, RotateCcw } from 'lucide-react'
import { setJourneyColor } from '@/app/store'
import { colorPresets, defaultPresets, presetIds } from '../colors'
import { destinations } from '../destinations'
import { planets, type JourneyState, type PlanetId } from '../store/model'

const preview = [
  { mode: 'focus', label: 'Focus', Icon: Crosshair },
  { mode: 'shortBreak', label: 'Short break', Icon: Coffee },
  { mode: 'longBreak', label: 'Long break', Icon: Moon },
] as const

export function ColorEditor({ journey }: { journey: JourneyState }) {
  const [id, setId] = useState(journey.currentPlanet)
  const preset = journey.colorOverrides[id] ?? defaultPresets[id]
  const palette = colorPresets[preset]

  return (
    <div>
      <label className="block text-[14px] font-medium">
        Destination
        <span className="relative mt-2 flex items-center">
          <span className="pointer-events-none absolute grid w-12 place-items-center" aria-hidden="true">
            <i className={`world ${id}`} />
          </span>
          <select className="
            h-12 w-full cursor-pointer appearance-none rounded-xl border border-line bg-[#071122]
            pr-10 pl-12 text-[15px] hover:border-accent phone:text-[16px]
          " value={id} onChange={(event) => setId(event.target.value as PlanetId)}>
            {planets.map((planet) => {
              const item = destinations[planet]
              return <option key={planet} value={planet}>{'galleryName' in item ? item.galleryName : item.name}</option>
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 text-quiet" size={17} />
        </span>
      </label>
      <fieldset className="mt-5">
        <legend className="mb-2.5 text-[14px] font-medium">Color preset</legend>
        <div className="grid grid-cols-3 gap-2.5 small-screen:grid-cols-2 small-screen:gap-2">
          {presetIds.map((key) => (
            <label key={key} className="cursor-pointer" style={{ color: colorPresets[key].focus }}>
              <input className="peer sr-only" type="radio" name="journey-color" value={key}
                checked={key === preset} onChange={() => void setJourneyColor(id, key)} />
              <span className="
                flex h-12 items-center gap-3 rounded-xl border border-line bg-[#071122] px-3.5
                hover:border-current peer-checked:border-current peer-checked:bg-current/10
                peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2
                small-screen:h-11 small-screen:gap-2 small-screen:px-2.5
              ">
                <span className="size-5 rounded-full bg-current shadow-[0_0_12px_color-mix(in_srgb,currentColor_32%,transparent)]" />
                <span className="text-[14px] font-medium text-copy capitalize">{key}</span>
                {key === preset && <Check className="ml-auto" size={17} aria-hidden="true" />}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex items-center justify-between">
        <h3 className="text-[16px]">Preview</h3>
        <button className="h-11 gap-1.5 rounded-lg px-2 text-[13px] text-quiet enabled:hover:text-accent disabled:cursor-default disabled:opacity-50"
          disabled={preset === defaultPresets[id]} onClick={() => void setJourneyColor(id, defaultPresets[id])}>
          <RotateCcw size={14} /> Reset to default
        </button>
      </div>
      <div data-destination={id} className="
        grid grid-cols-3 rounded-[15px] border border-line bg-base bg-cover bg-center pt-6 pb-4
        data-[destination=whirlpool]:bg-left data-[destination=whirlpool]:bg-size-[133%_auto]
      "
        style={{ backgroundImage: `linear-gradient(#03091466, #030914df), url("${destinations[id].thumb}")` }}>
        {preview.map(({ mode, label, Icon }) => (
          <div key={mode} className="flex flex-col items-center gap-3.5 text-[14px] font-medium phone:text-[12px]">
            <span className="
              grid size-14 place-items-center rounded-full border-2 bg-[#050e21ed] outline-2 outline-offset-4 outline-dotted
              shadow-[0_0_20px_color-mix(in_srgb,currentColor_40%,transparent)] transition-colors duration-600 phone:size-11
            " style={{ color: palette[mode] }}>
              <Icon size={20} aria-hidden="true" />
            </span>
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}
