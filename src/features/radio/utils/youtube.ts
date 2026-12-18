export interface VideoPlayer {
  playVideo(): void
  pauseVideo(): void
  setVolume(value: number): void
  mute(): void
  unMute(): void
  destroy(): void
  getIframe(): HTMLIFrameElement
  getVideoData?(): { title?: string }
}

interface Events {
  onReady(): void
  onStateChange(event: { data: number }): void
  onError(event: { data: number }): void
  onAutoplayBlocked(): void
}

type PlayerConstructor = new (element: HTMLElement, options: {
  videoId: string
  width: string
  height: string
  playerVars: { origin: string; playsinline: number; controls: number }
  events: Events
}) => VideoPlayer

const browser = window as Window & {
  YT?: { Player?: PlayerConstructor }
  onYouTubeIframeAPIReady?: () => void
}
let pending: Promise<PlayerConstructor> | undefined

function loadApi() {
  if (browser.YT?.Player) return Promise.resolve(browser.YT.Player)
  if (!pending) {
    pending = new Promise<PlayerConstructor>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      const timeout = window.setTimeout(fail, 15000)
      function fail() {
        clearTimeout(timeout)
        script.remove()
        pending = undefined
        reject(new Error('YouTube player could not load.'))
      }
      script.onerror = fail
      browser.onYouTubeIframeAPIReady = () => {
        clearTimeout(timeout)
        if (browser.YT?.Player) resolve(browser.YT.Player)
        else fail()
      }
      document.head.append(script)
    })
  }
  return pending
}

// Keep React's host in place. YouTube replaces only its child with an iframe.
export function embed(host: HTMLElement, videoId: string, events: Events, failed: () => void) {
  let player: VideoPlayer | undefined
  let disposed = false
  loadApi().then(Player => {
    if (disposed) return
    const element = document.createElement('div')
    host.replaceChildren(element)
    player = new Player(element, {
      videoId, width: '100%', height: '100%',
      playerVars: { origin: location.origin, playsinline: 1, controls: 1 },
      events,
    })
  }).catch(() => { if (!disposed) failed() })
  return {
    get player() { return player },
    destroy() {
      disposed = true
      player?.destroy()
      host.replaceChildren()
    },
  }
}
