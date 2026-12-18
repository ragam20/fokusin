import icon from '@/assets/images/fokusin.png'
import type { TimerState } from './engine'
import { notificationMessage } from './notification-messages'

export function notificationPermission() {
  if (!window.isSecureContext || typeof window.Notification !== 'function' ||
      typeof Notification.requestPermission !== 'function') return 'unsupported'
  return Notification.permission
}

const viewing = () => !document.hidden && document.hasFocus()
let channel: BroadcastChannel | undefined
let pending: number | undefined
let current: Notification | undefined

function dismiss() {
  window.clearTimeout(pending)
  current?.close()
  current = undefined
}

// A background tab may win the timer lock while another tab is in view.
export function watchNotificationFocus() {
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel('fokusin-notifications')
    channel.onmessage = ({ data }) => {
      if (data === 'viewing') dismiss()
      if (data === 'check' && viewing()) channel?.postMessage('viewing')
    }
  }
  function onFocus() {
    if (!viewing()) return
    dismiss()
    channel?.postMessage('viewing')
  }
  onFocus()
  window.addEventListener('focus', onFocus)
  document.addEventListener('visibilitychange', onFocus)
  return () => {
    window.removeEventListener('focus', onFocus)
    document.removeEventListener('visibilitychange', onFocus)
    channel?.close()
    channel = undefined
    dismiss()
  }
}

export function notifyCompletion(finished: TimerState, next: TimerState) {
  if (!finished.targetTimestamp || finished.targetTimestamp < performance.timeOrigin ||
      viewing() || notificationPermission() !== 'granted') return

  dismiss()
  channel?.postMessage('check')
  pending = window.setTimeout(() => {
    if (viewing() || notificationPermission() !== 'granted') return
    const message = notificationMessage(next)
    try {
      current = new Notification(message.title, {
        body: message.body,
        tag: `fokusin-${finished.sessionId}`,
        silent: true,
        icon,
      })
      message.advance()
      current.onclick = () => {
        window.focus()
        dismiss()
      }
    } catch (error) {
      // Some browsers only allow persistent notifications from a service worker.
      console.warn('Desktop notification unavailable', error)
    }
  }, channel ? 180 : 0)
}
