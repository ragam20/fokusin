import { Settings } from 'lucide-react'
import { useState } from 'react'
import { configure, useStore } from '@/app/store'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { limits } from '../store/model'

const labels = {
  focus: 'Focus',
  shortBreak: 'Short break',
  longBreak: 'Long break',
  interval: 'Long break interval',
  autoBreak: 'Automatically start breaks',
  autoFocus: 'Automatically start focus',
  sound: 'Notification sound',
  three: '3D visualization',
  reduce: 'Reduce motion',
}
export function SettingsDialog() {
  const [open, setOpen] = useState(false)
  const settings = useStore((s) => s.settings)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="settings" aria-label="Settings">
        <Settings size={18} />
        <span>Settings</span>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Settings</DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const next = { ...settings }
            for (const k of Object.keys(limits) as (keyof typeof limits)[])
              next[k] = Number(data.get(k))
            for (const key of ['autoBreak', 'autoFocus', 'sound', 'three', 'reduce'] as const)
              next[key] = data.has(key)
            void configure(next)
            setOpen(false)
          }}
        >
          {(Object.keys(limits) as (keyof typeof limits)[]).map((key) => (
            <label key={key}>
              {labels[key]}
              <span>
                <input
                  type="number"
                  name={key}
                  required
                  min={1}
                  max={limits[key]}
                  defaultValue={settings[key]}
                />
                {key === 'interval' ? 'sessions' : 'min'}
              </span>
            </label>
          ))}
          <hr />
          {(['autoBreak', 'autoFocus', 'sound', 'three', 'reduce'] as const).map((key) => (
            <label key={key}>
              {labels[key]}
              <Switch aria-label={labels[key]} name={key} defaultChecked={settings[key]} />
            </label>
          ))}
          <p>System reduced motion is always respected.</p>
          <footer className="flex justify-end gap-3 mt-5">
            <DialogClose type="button" className="settings">
              Cancel
            </DialogClose>
            <button className="primary">Save changes</button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  )
}
