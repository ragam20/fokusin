import { MotionConfig, useReducedMotion } from 'motion/react'
import { JourneyDialog } from '@/features/journey/components/journey-dialog'
import { useStore, storageHealth } from './store'
import { SettingsDialog } from '@/features/settings/components/settings-dialog'
import { SpaceshipCursor } from '@/components/animation/spaceship-cursor'
import { Dashboard } from './pages/dashboard/dashboard'

export function App() {
  const { mode, status } = useStore((s) => s.timer)
  const reduce = useStore((s) => s.settings.reduce)
  const reduced = !!useReducedMotion() || reduce
  const failed = storageHealth((s) => s.failed)
  return (
    <MotionConfig
      reducedMotion={reduced ? 'always' : 'never'}
      transition={{ duration: reduced ? 0 : 0.24 }}
    >
      <div className="shell" data-mode={mode} data-status={status} data-reduced={reduced}>
        <header>
          <div className="brand">
            <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="3.5" />
              <g transform="rotate(-34 24 24)">
                <ellipse cx="24" cy="24" rx="26" ry="7" stroke="currentColor" strokeWidth="2" />
                <path d="M9 24a15 15 0 0 1 30 0" fill="#050b18" stroke="currentColor" strokeWidth="3.5" />
                <circle cx="24" cy="24" r="5" fill="currentColor" />
              </g>
            </svg>
            Fokusin
          </div>
          <JourneyDialog />
          <div className="header-actions">
            <SettingsDialog />
          </div>
        </header>
        {failed && <p role="alert">Storage unavailable. Changes will only last in this tab.</p>}
        <Dashboard reduced={reduced} />
      </div>
      {!reduced && <SpaceshipCursor />}
    </MotionConfig>
  )
}
