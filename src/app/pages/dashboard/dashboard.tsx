import { TimerPanel } from '@/features/timer/components/timer-panel'
import { useTimer } from '@/features/timer/hooks/use-timer'
import { TaskPanel } from '@/features/tasks/components/task-panel'
import { JourneySky } from '@/features/journey/components/journey-sky'

export function Dashboard({ reduced }: { reduced: boolean }) {
  const clock = useTimer()
  return (
    <>
      <JourneySky reduced={reduced} pulse={clock.pulse} />
      <main>
        <TimerPanel reduced={reduced} {...clock} />
        <TaskPanel />
      </main>
    </>
  )
}
