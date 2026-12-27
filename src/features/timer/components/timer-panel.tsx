import { RotateCcw, SkipForward, Play, Pause, Crosshair, Coffee, Moon } from 'lucide-react'
import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { control, useStore } from '@/app/store'
import { playButtonSound, type useTimer } from '@/features/timer/hooks/use-timer'
import { modes, type TimerMode } from '@/features/timer/utils/engine'
import { Reactor } from '@/features/visualization/components/reactor'
import { DigitalTimer } from './digital-timer'
import { LaunchSmoke, type LaunchAction } from './launch-smoke'
import './timer-controls.css'

const labels = { focus: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' }
const icons = { focus: Crosshair, shortBreak: Coffee, longBreak: Moon }

const auxControl = `size-[54px] rounded-full border border-[#bad8ff63] bg-[linear-gradient(145deg,#1c324cc9,#030c1bde)]
  shadow-[inset_0_1px_#ffffff14,0_6px_18px_#0005] backdrop-blur-[14px] hover:border-accent hover:text-accent
  hover:[background:#09182deb] phone:size-[46px] group-data-[timer-view=compact]/app:size-[46px]`

type Props = ReturnType<typeof useTimer> & { reduced: boolean }

export function TimerPanel({ reduced, timer, display, progress, pulse }: Props) {
  const { settings, tasks, activeId } = useStore()
  const { mode, status, cycleFocusSessions: count } = timer
  const running = status === 'running'
  const flash = useRef<HTMLSpanElement>(null)
  const [sweepSession, setSweepSession] = useState<string>()
  const [burst, setBurst] = useState<{ id: number; action: LaunchAction } | null>(null)
  const action = running ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'
  const { timerView } = settings
  const compact = timerView === 'compact'
  const digital = timerView === 'timerOnly' || timerView === 'flip'
  const active = tasks.find((t) => t.id === activeId)
  const state = running ? (mode === 'focus' ? 'Focusing' : 'Resting') : status === 'paused' ? 'Paused' : 'Ready'

  async function switchMode(target: TimerMode | 'skip') {
    const change = await control(target)
    if (!change || change.previous.mode === change.next.mode) return
    if (!reduced) setSweepSession(change.next.sessionId)
    playButtonSound(change.next.mode)
  }

  return (
    <section className="relative flex flex-col items-center stacked:w-full" aria-label="Focus timer">
      <div className="
        flex w-full max-w-[434px] rounded-[30px] border border-line bg-[#07101fcf] p-[5px]
        shadow-[inset_0_1px_#ffffff06,0_6px_24px_#0002] stacked:w-[94%]
      ">
        {modes.map((m) => {
          const Icon = icons[m]
          return (
            <button className="
              relative isolate h-[41px] flex-1 rounded-[inherit] text-[14px] font-[550] whitespace-nowrap
              text-[#b1bfd4] first:flex-[.84] hover:text-accent aria-pressed:text-accent phone:h-[42px]
              phone:gap-1.5 phone:text-[13px] tiny:[&_svg]:hidden
            " key={m} aria-pressed={m === mode} onClick={() => switchMode(m)}>
              {m === mode && <motion.span className="
                absolute inset-0 -z-10 rounded-[inherit] bg-[color-mix(in_srgb,var(--accent)_14%,#09111e)]
                shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_38%,transparent)]
              " layoutId="mode" />}
              {m === mode && sweepSession === timer.sessionId && (
                <span className="mode-sweep" aria-hidden="true" onAnimationEnd={() => setSweepSession(undefined)} />
              )}
              <Icon size={16} />
              {labels[m]}
            </button>
          )
        })}
      </div>
      <div className="relative mt-(--dial-gap) mb-[var(--dial-bottom,var(--dial-gap))] grid h-(--dial) w-[var(--dial-width,var(--dial))]
        place-items-center transition-[width,height,margin] duration-350 ease-in-out [container-type:inline-size]">
        {compact && <div className="compact-glass" aria-hidden="true" />}
        {!digital && <Reactor {...{ mode, status, progress, pulse, reduced, compact }} enabled={settings.three} />}
        <div className="pointer-events-none relative grid justify-items-center gap-[4cqw]">
          <motion.div className="
            flex items-center gap-[9px] font-heading text-[clamp(13px,3.6cqw,17px)] font-[550]
            tracking-[.04em] text-accent [text-shadow:0_1px_5px_#020817,0_0_12px_#020817]
          " key={state} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <i className="size-[7px] rounded-full bg-current shadow-[0_0_10px_currentColor]" />{state}
          </motion.div>
          <motion.div key={timerView} role="timer"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.35 }}>
            {digital ? (
              <>
                <span className="sr-only">{display}</span>
                <DigitalTimer display={display} progress={progress} flip={timerView === 'flip'} reduced={reduced} />
              </>
            ) : (
              <div className="
                pr-[.085em] font-mono text-[20.5cqw] leading-none font-medium tracking-[-.085em] text-[#f3faff]
                [text-shadow:0_0_28px_color-mix(in_srgb,var(--accent)_30%,transparent)]
              ">{display}</div>
            )}
          </motion.div>
          <div
            className="flex h-[4.5cqw] items-center gap-[min(2cqw,10px)] group-data-[timer-view=compact]/app:gap-[1.5cqw]"
            role="img"
            aria-label={`${count} of ${settings.interval} focus sessions completed this cycle`}
          >
            {Array.from({ length: settings.interval }, (_, i) => (
              <motion.i
                key={i}
                data-lit={i < count || (i === count && mode === 'focus')}
                data-filled={i < count}
                className="
                  aspect-square h-[clamp(7px,2.1cqw,11px)] rounded-full border border-[#647d9b] bg-[#192c43]
                  group-data-[timer-view=compact]/app:h-[clamp(6px,2.7cqw,8px)]
                  transition-colors duration-300 data-[filled=true]:bg-accent data-[lit=true]:border-accent
                  data-[lit=true]:shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_50%,transparent)]
                "
                animate={{ scale: i < count ? 1.1 : 1 }}
              />
            ))}
          </div>
        </div>
      </div>
      {active && (
        <motion.div className="
          -mt-2 mb-[15px] flex max-w-[80%] items-center gap-[9px] rounded-full bg-[#040b17cd] px-3.5 py-1.5
          text-[14px] text-white [&_svg]:flex-none [&_svg]:text-accent
        " key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Crosshair size={15} />
          <span className="truncate">{active.title}</span>
        </motion.div>
      )}
      <div className="timer-controls flex items-center gap-5 transition-[gap] duration-350 ease-in-out
        phone:gap-[13px] group-data-[timer-view=compact]/app:gap-[13px]">
        <button className={auxControl} aria-label="Reset timer" title="Reset timer" onClick={() => control('reset')}>
          <RotateCcw size={21} />
        </button>
        <motion.button
          className="
            launch relative isolate h-[62px] w-[212px] rounded-[18px] bg-transparent hover:bg-transparent
            phone:h-[54px] phone:w-[164px]
            group-data-[timer-view=compact]/app:h-[46px] group-data-[timer-view=compact]/app:w-[150px]
          "
          aria-label={action}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          whileHover={reduced ? undefined : { y: -2 }}
          onClick={async (event) => {
            const change = await control(running ? 'pause' : 'start')
            if (!change) return
            if (!running) playButtonSound(change.previous.status === 'paused' ? 'resume' : 'start')
            if (reduced) return
            setBurst({ id: event.timeStamp, action })
            flash.current?.animate(
              { transform: ['translateX(-120%)', 'translateX(120%)'] },
              { duration: 400, easing: 'ease-out' },
            )
          }}
        >
          {burst && (
            <LaunchSmoke key={burst.id} action={burst.action} onFinish={() => setBurst(null)} />
          )}
          <span className="launch-face" aria-hidden="true">
            <span className="launch-flash" ref={flash} />
            <AnimatePresence initial={false}>
              <motion.span className="
                absolute inset-0 flex items-center justify-center gap-2.5 font-heading text-[19px] font-bold
                group-data-[timer-view=compact]/app:gap-1.5 group-data-[timer-view=compact]/app:text-[15px]
                tracking-[.08em] uppercase phone:gap-[7px] phone:text-[16px] [&_svg]:w-[19px]
                [&_svg]:fill-current phone:[&_svg]:w-4
              " key={action}
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }} transition={{ duration: reduced ? 0 : 0.16 }}>
                {running ? <Pause /> : <Play />}
                {action}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.button>
        <button className={auxControl} aria-label="Skip phase" title="Skip phase" onClick={() => switchMode('skip')}>
          <SkipForward size={21} />
        </button>
      </div>
      <div role="status" className="sr-only">
        {labels[mode]} {status}
      </div>
    </section>
  )
}
