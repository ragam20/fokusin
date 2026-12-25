import { useEffect, useState } from 'react'
import { Tabs } from 'radix-ui'
import { Headphones, ListChecks, Maximize2, Minimize2 } from 'lucide-react'
import { motion } from 'motion/react'
import { panel } from '@/components/ui/styles'
import { RadioVideo } from '@/features/radio/components/radio'
import { PlayerPanel, Spectrum } from '@/features/radio/components/player-panel'
import { usePlayback } from '@/features/radio/store/radio'
import { TimerPanel } from '@/features/timer/components/timer-panel'
import { useTimer } from '@/features/timer/hooks/use-timer'
import { TaskPanel } from '@/features/tasks/components/task-panel'
import { JourneySky } from '@/features/journey/components/journey-sky'
import { DailyMission } from '@/features/daily-mission/components/daily-mission'

export function Dashboard({ reduced }: { reduced: boolean }) {
  const clock = useTimer()
  const hasVideo = usePlayback(s => !!s.video)

  useEffect(() => {
    document.title = `Fokusin | ${clock.display}`
  }, [clock.display])

  return (
    <>
      <JourneySky reduced={reduced} pulse={clock.pulse} />
      <main data-video={hasVideo} className="group/dashboard
        mx-auto grid min-h-[calc(100svh-clamp(76px,10svh,104px))] max-w-[1480px]
        grid-cols-[minmax(0,1fr)_clamp(340px,30vw,425px)] items-center gap-[3vw] pt-6 pr-[6vw]
        pb-[clamp(60px,11svh,120px)] pl-[3vw] compact:gap-[1vw] compact:pr-[4vw] compact:pl-[2vw]
        stacked:flex stacked:flex-col stacked:gap-0 stacked:pt-[26px] stacked:pr-0 stacked:pb-[42px] stacked:pl-0
        stacked:data-[video=true]:[&_:focus]:scroll-mt-[248px]
      ">
        <TimerPanel reduced={reduced} {...clock} />
        <div className="sticky top-3 flex min-w-0 flex-col gap-3 stacked:contents
          h-[clamp(440px,calc(100dvh-170px),680px)] group-data-[video=true]/dashboard:h-[clamp(480px,calc(100dvh-148px),810px)]">
          <RadioVideo />
          <DashboardTabs reduced={reduced} />
        </div>
      </main>
    </>
  )
}

function DashboardTabs({ reduced }: { reduced: boolean }) {
  const [tab, setTab] = useState('tasks')
  const [expanded, setExpanded] = useState(false)
  const expandLabel = expanded ? 'Collapse panel' : 'Expand panel'
  const playing = usePlayback(s => s.playing)
  const error = usePlayback(s => s.error)
  const content = 'min-h-0 flex-auto overflow-y-auto px-5 [scrollbar-width:thin] [scrollbar-color:#32506b_transparent] data-[state=inactive]:hidden stacked:overflow-visible phone:px-4'

  return (
    <Tabs.Root value={tab} onValueChange={setTab} className={`${panel} flex min-h-0 flex-auto flex-col overflow-hidden px-0!
      transition-[flex-grow] duration-200 [&:has(>[data-state=active]_[data-list-open=false])]:grow-0
      group-has-[.whirlpool-sky]/app:bg-[#02081999]
      stacked:mt-9 stacked:w-[min(92%,570px)] stacked:flex-none`}>
      <div className="flex shrink-0 items-center gap-1 border-b border-line bg-[#061225]/5 p-1.5">
        <Tabs.List aria-label="Dashboard" className="flex min-w-0 flex-1">
          {(['tasks', 'music'] as const).map(value => (
            <Tabs.Trigger key={value} value={value} className="
              relative isolate h-11 flex-1 rounded-[16px] font-heading font-semibold text-quiet data-[state=active]:text-accent
            ">
              {tab === value && <motion.span layoutId="dashboard-tab" aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-[inherit] border border-accent/25 bg-accent/10" />}
              {value === 'tasks' ? <><ListChecks size={18}/>Tasks</> : <>
                {playing ? <Spectrum small live decorative/> : <Headphones size={18}/>}Music
                {error && <span className="size-1.5 rounded-full bg-amber-300" aria-label="Playback error" />}
              </>}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <button className="size-11 shrink-0 rounded-[14px] text-quiet hover:text-accent aria-expanded:bg-accent/10 aria-expanded:text-accent"
          aria-label={expandLabel} title={expandLabel} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
      <Tabs.Content forceMount value="tasks" asChild>
        <motion.div layoutScroll className={`${content} flex flex-col`}>
          <motion.div className="shrink-0 overflow-hidden" initial={false} inert={expanded}
            animate={{ height: expanded ? 0 : 'auto', opacity: expanded ? 0 : 1 }}>
            <DailyMission reduced={reduced} />
          </motion.div>
          <TaskPanel />
        </motion.div>
      </Tabs.Content>
      <Tabs.Content forceMount value="music" asChild>
        <motion.div layoutScroll className={content}>
          <PlayerPanel active={tab === 'music'} expanded={expanded} />
        </motion.div>
      </Tabs.Content>
    </Tabs.Root>
  )
}
