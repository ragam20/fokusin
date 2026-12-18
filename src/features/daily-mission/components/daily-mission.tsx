import { iconButton } from '@/components/ui/styles'
import { useEffect, useRef, useState } from 'react'
import { Check, CircleCheck, Clock3, Pencil, Rocket, Target, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { reconcile, setDailyTarget, useStore } from '@/app/store'
import { maxTarget } from '../store/model'

export function DailyMission({ reduced }: { reduced: boolean }) {
  const { date, sessions, target, minutes } = useStore((s) => s.dailyMission)
  const [editing, setEditing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)
  const complete = sessions >= target
  const percent = Math.min(100, Math.round(100 * sessions / target))
  const hours = Math.floor(minutes / 60)
  const duration = (hours ? hours + 'h ' : '') + minutes % 60 + 'm'
  const Icon = complete ? CircleCheck : Target

  useEffect(() => {
    // Focus and visibility changes are also reconciled by the timer.
    const midnight = new Date().setHours(24, 0, 0, 0)
    const handle = window.setTimeout(() => void reconcile(), midnight - Date.now())
    return () => clearTimeout(handle)
  }, [date])

  function closeEditor() {
    setEditing(false)
    editButton.current?.focus()
  }

  return (
    <div className={`relative group/mission border-b border-line pt-3 pb-5 [--signal:var(--accent)] data-[complete=true]:[--signal:var(--color-success)]`} role="region" aria-label="Daily Mission" data-complete={complete}>
      <AnimatePresence initial={false}>
        {complete && !reduced && (
          <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_28px_#34d39941,0_0_22px_#34d39924]" aria-hidden="true"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2 }} />
        )}
      </AnimatePresence>
      <div className="flex items-center justify-between">
        <h2 className="
          gap-[9px] text-[20px] group-data-[complete=true]/mission:text-success narrow:text-[17px]
          [&_svg]:text-(--signal)
        " aria-live="polite">
          <Icon size={21} />{complete ? 'Mission Accomplished' : 'Daily Mission'}
        </h2>
        <button className={iconButton} aria-label="Edit daily target" aria-expanded={editing}
          ref={editButton} onClick={() => setEditing(!editing)}>
          <Pencil />
        </button>
      </div>
      {editing && (
        <form className="flex items-center justify-between [&_button:first-of-type]:text-(--signal)" onSubmit={(e) => {
          e.preventDefault()
          void setDailyTarget(Number(new FormData(e.currentTarget).get('target')))
          closeEditor()
        }} onKeyDown={(e) => {
          if (e.key === 'Escape') closeEditor()
        }}>
          <label className="mr-auto flex min-h-12 items-center text-[14px] narrow:text-[12px]" htmlFor="mission-target">Sessions per day</label>
          <input className="w-[66px] text-[16px] narrow:w-[54px]" id="mission-target" name="target" type="number" min={1} max={maxTarget}
            autoFocus required defaultValue={target} />
          <button className={iconButton} aria-label="Save daily target"><Check /></button>
          <button type="button" className={iconButton} aria-label="Cancel editing target"
            onClick={closeEditor}><X /></button>
        </form>
      )}
      <div className="mt-2 mb-[13px] ml-[9px] flex items-center justify-between gap-[21px] font-mono text-[16px] text-(--signal)" role="progressbar" aria-label="Daily focus sessions"
        aria-valuenow={Math.min(sessions, target)} aria-valuemax={target}
        aria-valuetext={`${sessions} of ${target} sessions`}>
        <div className="h-[3px] flex-1 rounded-sm bg-[repeating-linear-gradient(90deg,#6583a6b0_0_4px,transparent_4px_8px)]">
          <motion.div className="
            relative h-full rounded-[inherit] bg-current
            shadow-[0_0_10px_color-mix(in_srgb,currentColor_42%,transparent)]
          " initial={false} animate={{ width: `${percent}%` }}
            transition={{ duration: reduced ? 0 : 0.8, ease: 'easeOut' }}>
            <Rocket className="
              absolute -top-2 -right-2.5 rotate-45 fill-[#0a1930]
              drop-shadow-[0_0_5px_color-mix(in_srgb,currentColor_65%,transparent)]
            " size={19} />
          </motion.div>
        </div>
        <strong className="font-semibold">{percent}%</strong>
      </div>
      <div className="
        flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 text-[13px] text-quiet
        narrow:text-[12px] [&_span]:flex [&_span]:items-center [&_span]:gap-1.5
      ">
        <span><b className="font-mono text-[14px] font-[550] text-copy">{sessions} / {target}</b> focus {target === 1 ? 'session' : 'sessions'}</span>
        <span><Clock3 size={14} /> {duration} focused today</span>
      </div>
    </div>
  )
}
