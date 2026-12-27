import { useLayoutEffect } from 'react'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { JourneyDialog } from '@/features/journey/components/journey-dialog'
import { selectAccent, useStore, storageHealth } from './store'
import { SettingsDialog } from '@/features/settings/components/settings-dialog'
import { TimerViewDialog } from '@/features/timer/components/timer-view-dialog'
import { SpaceshipCursor } from '@/components/animation/spaceship-cursor'
import { Dashboard } from './pages/dashboard/dashboard'

export function App() {
  const { mode, status } = useStore((s) => s.timer)
  const accent = useStore(selectAccent)
  const { reduce, timerView } = useStore((s) => s.settings)
  const reduced = !!useReducedMotion() || reduce
  const failed = storageHealth((s) => s.failed)
  useLayoutEffect(() => {
    // Dialogs and menus are portalled outside the app container.
    document.documentElement.style.setProperty('--accent', accent)
  }, [accent])

  return (
    <MotionConfig
      reducedMotion={reduced ? 'always' : 'never'}
      transition={{ duration: reduced ? 0 : 0.24 }}
    >
      <div className="group/app relative isolate min-h-svh overflow-clip [--header-height:clamp(76px,10svh,104px)] stacked:[--header-height:74px]"
        data-mode={mode} data-status={status}
        data-reduced={reduced} data-timer-view={timerView}>
        <header className="
          flex h-(--header-height) items-center justify-between px-[max(4.5vw,(100vw-1500px)/2)]
        ">
          <div className="
            flex items-center gap-2.5 font-heading text-[28px] font-[650] tracking-[-1.2px] text-white
            stacked:gap-1.5 stacked:text-[23px]
          ">
            <svg className="text-accent drop-shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_35%,transparent)] phone:w-9" width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="3.5" />
              <g transform="rotate(-34 24 24)">
                <ellipse cx="24" cy="24" rx="26" ry="7" stroke="currentColor" strokeWidth="2" />
                <path d="M9 24a15 15 0 0 1 30 0" fill="#050b18" stroke="currentColor" strokeWidth="3.5" />
                <circle cx="24" cy="24" r="5" fill="currentColor" />
              </g>
            </svg>
            <span className="max-[440px]:sr-only">Fokusin</span>
          </div>
          <JourneyDialog />
          <div className="flex items-center gap-2 phone:gap-1">
            <TimerViewDialog />
            <SettingsDialog />
          </div>
        </header>
        {failed && <p className="text-center text-[#ffd28b]" role="alert">Storage unavailable. Changes will only last in this tab.</p>}
        <Dashboard reduced={reduced} />
      </div>
      {!reduced && <SpaceshipCursor />}
    </MotionConfig>
  )
}
