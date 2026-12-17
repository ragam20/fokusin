import { RotateCcw, SkipForward, Play, Pause, Crosshair, Coffee, Moon } from 'lucide-react'
import { motion } from 'motion/react'
import { control, useStore } from '@/app/store'
import type { useTimer } from '@/features/timer/hooks/use-timer'
import { modes } from '@/features/timer/utils/engine'
import { Reactor } from '@/features/visualization/components/reactor'

const labels = { focus: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' }
const icons = { focus: Crosshair, shortBreak: Coffee, longBreak: Moon }

type Props = ReturnType<typeof useTimer> & { reduced: boolean }

export function TimerPanel({ reduced, timer, display, progress, pulse }: Props) {
  const { settings, tasks, activeId } = useStore()
  const { mode, status, cycleFocusSessions: count } = timer
  const running = status === 'running'
  const active = tasks.find((t) => t.id === activeId)
  const state = running ? (mode === 'focus' ? 'Focusing' : 'Resting') : status === 'paused' ? 'Paused' : 'Ready'
  return (
    <section aria-label="Focus timer">
      <div className="modes">
        {modes.map((m) => {
          const Icon = icons[m]
          return (
            <button key={m} aria-pressed={m === mode} onClick={() => control(m)}>
              {m === mode && <motion.span layoutId="mode" />}
              <Icon size={16} />
              {labels[m]}
            </button>
          )
        })}
      </div>
      <div className="stage">
        <Reactor {...{ mode, status, progress, pulse, reduced }} enabled={settings.three} />
        <div className="readout">
          <motion.div className="status" key={state} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <i />{state}
          </motion.div>
          <div role="timer">{display}</div>
          <div
            className="cycle"
            role="img"
            aria-label={`${count} of ${settings.interval} focus sessions completed this cycle`}
          >
            {Array.from({ length: settings.interval }, (_, i) => (
              <motion.i
                key={i}
                className={i < count ? 'filled' : i === count && mode === 'focus' ? 'current' : ''}
                animate={{ scale: i < count ? 1.1 : 1 }}
              />
            ))}
          </div>
        </div>
      </div>
      {active && (
        <motion.div className="active" key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Crosshair size={15} />
          <span className="truncate">{active.title}</span>
        </motion.div>
      )}
      <div className="controls">
        <button aria-label="Reset timer" title="Reset timer" onClick={() => control('reset')}>
          <RotateCcw />
        </button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          className="primary"
          onClick={() => control(running ? 'pause' : 'start')}
        >
          {running ? <Pause /> : <Play />}
          {running ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'}
        </motion.button>
        <button aria-label="Skip phase" title="Skip phase" onClick={() => control('skip')}>
          <SkipForward />
        </button>
      </div>
      <div role="status" className="sr-only">
        {labels[mode]} {status}
      </div>
    </section>
  )
}
