import { headerButton, primaryButton, secondaryButton } from '@/components/ui/styles'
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
import { notificationPermission } from '@/features/timer/utils/desktop-notifications'
import { limits } from '../store/model'

const labels = {
  focus: 'Focus',
  shortBreak: 'Short break',
  longBreak: 'Long break',
  interval: 'Long break interval',
  autoBreak: 'Automatically start breaks',
  autoFocus: 'Automatically start focus',
  buttonSounds: 'Timer button sounds',
  sound: 'Notification sound',
  desktopNotifications: 'Desktop notifications',
  three: '3D visualization',
  spaceEvents: 'Random space events',
  reduce: 'Reduce motion',
}
const switches = ['autoBreak', 'autoFocus', 'buttonSounds', 'sound', 'desktopNotifications', 'three', 'spaceEvents', 'reduce'] as const

function DesktopNotifications({ enabled }: { enabled: boolean }) {
  const [permission, setPermission] = useState(notificationPermission)
  const [checked, setChecked] = useState(enabled && permission === 'granted')
  const [asking, setAsking] = useState(false)
  const blocked = permission === 'denied' || permission === 'unsupported'

  async function toggle(value: boolean) {
    if (!value) return setChecked(false)
    setAsking(true)
    try {
      const result = notificationPermission() === 'default'
        ? await Notification.requestPermission()
        : notificationPermission()
      setPermission(result)
      setChecked(result === 'granted')
    } catch {
      setPermission('unsupported')
    } finally {
      setAsking(false)
    }
  }

  return (
    <div className="flex min-h-12 items-center justify-between gap-4 py-2 [&_button]:shrink-0 [&_button:disabled]:opacity-50">
      <div className="text-[14px]">
        {labels.desktopNotifications}
        <p id="notification-help" className="mt-1 text-xs text-slate-400" role="status">
          {permission === 'unsupported' ? 'Requires a supported browser and a secure connection.'
            : permission === 'denied' ? 'Allow notifications in your browser’s site settings, then reopen Settings.'
            : asking ? 'Waiting for browser permission…'
            : 'Get a session alert when Fokusin is in the background.'}
        </p>
      </div>
      <Switch name="desktopNotifications" aria-label={labels.desktopNotifications}
        aria-describedby="notification-help" checked={checked} disabled={blocked || asking}
        onCheckedChange={toggle} />
    </div>
  )
}

export function SettingsDialog() {
  const [open, setOpen] = useState(false)
  const settings = useStore((s) => s.settings)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={headerButton} aria-label="Settings">
        <Settings size={18} />
        <span>Settings</span>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Settings</DialogTitle>
        <form className="mt-[15px] phone:[&>label]:min-h-11"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const next = { ...settings }
            for (const k of Object.keys(limits) as (keyof typeof limits)[])
              next[k] = Number(data.get(k))
            for (const key of switches)
              next[key] = data.has(key)
            void configure(next)
            setOpen(false)
          }}
        >
          {(Object.keys(limits) as (keyof typeof limits)[]).map((key) => (
            <label className="flex min-h-12 items-center justify-between text-[14px]" key={key}>
              {labels[key]}
              <span className="flex w-[145px] items-center gap-[9px] text-quiet tiny:w-32">
                <input className="w-[72px] font-mono tiny:w-[60px]"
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
          <hr className="my-[14px] text-line" />
          {switches.map((key) => key === 'desktopNotifications' ? (
            <DesktopNotifications key={key} enabled={settings.desktopNotifications} />
          ) : (
            <label className="flex min-h-12 items-center justify-between text-[14px]" key={key}>
              {labels[key]}
              <Switch aria-label={labels[key]} name={key} defaultChecked={settings[key]} />
            </label>
          ))}
          <p>System reduced motion is always respected.</p>
          <footer className="flex justify-end gap-3 mt-5">
            <DialogClose type="button" className={secondaryButton}>
              Cancel
            </DialogClose>
            <button className={primaryButton}>Save changes</button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  )
}
