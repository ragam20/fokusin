import { useEffect } from 'react'
import { TimerPanel } from '@/features/timer/components/timer-panel'
import { useTimer } from '@/features/timer/hooks/use-timer'
import { TaskPanel } from '@/features/tasks/components/task-panel'
import { JourneySky } from '@/features/journey/components/journey-sky'
import { DailyMission } from '@/features/daily-mission/components/daily-mission'

export function Dashboard({ reduced }: { reduced: boolean }) {
  const clock = useTimer()

  useEffect(() => {
    document.title = `Fokusin | [${clock.display.replace(':', '.')}]`
  }, [clock.display])

  return (
    <>
      <JourneySky reduced={reduced} pulse={clock.pulse} />
      <main className="
        mx-auto grid min-h-[calc(100svh-clamp(76px,10svh,104px))] max-w-[1480px]
        grid-cols-[minmax(0,1fr)_clamp(340px,30vw,425px)] items-center gap-[3vw] pt-6 pr-[6vw]
        pb-[clamp(60px,11svh,120px)] pl-[3vw] compact:gap-[1vw] compact:pr-[4vw] compact:pl-[2vw]
        stacked:block stacked:pt-[26px] stacked:pr-0 stacked:pb-[42px] stacked:pl-0
      ">
        <TimerPanel reduced={reduced} {...clock} />
        <div className="grid min-w-0 gap-4 stacked:mx-auto stacked:mt-[60px] stacked:w-[min(92%,570px)]">
          <DailyMission reduced={reduced} />
          <TaskPanel />
        </div>
      </main>
    </>
  )
}
