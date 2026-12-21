import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { TimerState } from '@/features/timer/utils/engine'
const Scene = lazy(() => import('./scene'))
export interface Props extends Pick<TimerState, 'mode' | 'status'> {
  reduced: boolean
  progress: number
  pulse: number
  enabled: boolean
}

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
function canRender() {
  try {
    if (!window.WebGL2RenderingContext) return false
    const context = document.createElement('canvas').getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
function WebGL(props: Props) {
  const [supported, setSupported] = useState(canRender)
  const fail = useCallback(() => setSupported(false), [])
  const layer = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(!document.hidden)
  useEffect(() => {
    if (!layer.current) return
    let inView = true
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    observer.observe(layer.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [supported])
  return supported ? (
    <div ref={layer} className="absolute inset-0">
      <Boundary>
        <Suspense fallback={null}>
          <Scene {...props} visible={visible} fail={fail} />
        </Suspense>
      </Boundary>
    </div>
  ) : null
}

function CompactDial({ mode, status, reduced }: Props) {
  const orbits = useRef<SVGGElement>(null)
  useEffect(() => {
    if (!orbits.current || reduced) return
    // Change speed without jumping to a different point on the ellipse.
    const speed = status === 'paused' ? 0 : status === 'idle' ? 1 : mode === 'focus' ? 1.6 : 0.7
    for (const animation of orbits.current.getAnimations({ subtree: true })) {
      animation.updatePlaybackRate(speed)
    }
  }, [mode, status, reduced])

  return (
    <g>
      <circle r="223" strokeOpacity=".32" />
      <circle r="235" strokeWidth="6" pathLength="360" strokeDasharray="1 5" opacity=".42" />
      <g ref={orbits}>
        {[-27, 207].map(angle => (
          <g key={angle} transform={`rotate(${angle})`}>
            <ellipse rx="338" ry="176" stroke="url(#trails)" strokeWidth="2" />
            <ellipse rx="338" ry="176" pathLength="1000" stroke="white" strokeWidth="11"
              strokeDasharray="0.1 999.9" strokeLinecap="round" className="electron" />
          </g>
        ))}
      </g>
    </g>
  )
}

export function Reactor({ compact, ...props }: Props & { compact: boolean }) {
  const { status, progress, pulse, reduced, enabled, mode } = props
  const radius = compact ? 214 : 192
  const running = status === 'running'
  return (
    <div className="
      reactor pointer-events-none absolute inset-y-0 -left-1/4 h-full w-[150%] text-accent
      group-data-[status=paused]/app:opacity-[.68]
    " aria-hidden="true">
      {!compact && enabled && !reduced && <WebGL {...props} />}
      <svg viewBox="-375 -250 750 500" className="orbits pointer-events-none absolute inset-0 size-full text-accent" fill="none" stroke="currentColor">
        <defs>
          <radialGradient id="lens" cy="42%" r="59%">
            <stop stopColor="#050b19" stopOpacity=".93" />
            <stop offset=".68" stopColor="#061225" stopOpacity=".97" />
            <stop offset=".92" stopColor="#0a2037" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".32" />
          </radialGradient>
          <linearGradient id="steel" x2=".45" y2="1">
            <stop stopColor="#effaff" />
            <stop offset=".13" stopColor="#4c7594" />
            <stop offset=".38" stopColor="#142843" />
            <stop offset=".57" stopColor="#426784" />
            <stop offset=".78" stopColor="#16304c" />
            <stop offset="1" stopColor="#a3c3d8" />
          </linearGradient>
          <linearGradient id="trails">
            <stop stopColor="currentColor" stopOpacity=".65" />
            <stop offset=".25" stopColor="currentColor" stopOpacity=".04" />
            <stop offset=".75" stopColor="currentColor" stopOpacity=".04" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".55" />
          </linearGradient>
          <radialGradient id="flare">
            <stop stopColor="white" />
            <stop offset=".14" stopColor="currentColor" stopOpacity=".8" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        {compact ? <CompactDial {...props} /> : <ClassicDial {...props} />}
        <circle r={radius} strokeWidth="5" strokeOpacity=".13" />
        <motion.circle
          r={radius} className={compact ? undefined : 'glow'} strokeWidth="4" strokeLinecap="round"
          transform="rotate(-90)" initial={false} animate={{ pathLength: progress }}
          transition={{ duration: reduced ? 0 : 0.45, ease: 'linear' }}
        />
        <g transform={`rotate(${progress * 360})`} className="transition-transform duration-[450ms] ease-linear">
          <circle cy={-radius} r={compact ? 23 : 18} fill="url(#flare)" stroke="none" />
          <circle cy={-radius} r={compact ? 6 : 4.5} fill="white" />
        </g>
      </svg>
      <AnimatePresence initial={false}>
        {running && !reduced && (
          <motion.div
            className="ignition" key={mode}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.96, 1.05, 1] }}
            transition={{ duration: 1.2 }}
          />
        )}
      </AnimatePresence>
      {pulse > 0 && !reduced && (
        <motion.div
          key={pulse} className="pulse"
          initial={{ scale: 0.8, opacity: 1 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      )}
    </div>
  )
}

function ClassicDial({ mode, status, reduced }: Props) {
  return (
    <>
      <g stroke="url(#trails)" strokeWidth=".8" transform="rotate(-21)">
        <ellipse rx="340" ry="105" />
        <ellipse rx="327" ry="113" strokeDasharray="1 5" />
        <g stroke="none">
          {[-340, 340].map((x) => (
            <g key={x}>
              <circle cx={x} r="15" fill="url(#flare)" />
              <circle cx={x} r="3" fill="white" />
            </g>
          ))}
        </g>
      </g>
      <g>
        <circle r="238" strokeWidth=".8" opacity=".28" />
        <circle r="231" strokeDasharray="1 4" opacity=".5" />
        <g className="animate-[orbit_130s_linear_infinite] group-data-[status=paused]/app:[animation-play-state:paused]">
          <circle r="225" stroke="url(#steel)" strokeWidth="3" pathLength="360" strokeDasharray="52 2 4 2 17 13" />
          <circle r="225" className="glow" strokeWidth="3" pathLength="360" strokeDasharray="17 73" transform="rotate(-32)" />
        </g>
        <circle r="211" stroke="#071629" strokeWidth="18" />
        <circle r="215" strokeWidth="8" pathLength="360" strokeDasharray=".35 1.65" opacity=".6" />
        <circle r="215" strokeWidth="9" pathLength="360" strokeDasharray=".5 9.5" />
        <circle r="205" strokeWidth="4" stroke="url(#steel)" />
        <circle r="199" strokeOpacity=".4" fill="url(#lens)" />
        <circle r="183" strokeOpacity=".26" />
        <circle r="177" strokeWidth="1.5" strokeDasharray="1 6" strokeOpacity=".36" />
        <path d="M-162 -52A170 170 0 0 1 162 -52" stroke="url(#steel)" opacity=".5" />
        <AnimatePresence initial={false}>
          {status === 'running' && !reduced && (
            <motion.circle
              key={mode} r="205" className="glow" stroke="white" strokeWidth="3"
              strokeLinecap="round" strokeDasharray="210 1100"
              initial={{ strokeDashoffset: 210, opacity: 0 }}
              animate={{ strokeDashoffset: -1080, opacity: [0, 1, 0] }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
            />
          )}
        </AnimatePresence>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M-6 -243L0 -235 6 -243Z" fill="currentColor" stroke="none" />
            <path d="M-15 -238H-10 M10 -238H15" />
          </g>
        ))}
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <ellipse cx="205" rx="53" ry="2" fill="url(#flare)" stroke="none" />
          <path d="M205 0H334" opacity=".32" strokeWidth=".75" />
          <circle cx="205" r="18" fill="url(#flare)" stroke="none" />
          <circle cx="205" r="2.5" fill="white" />
        </g>
      ))}
    </>
  )
}
