import { useEffect, useRef } from 'react'
import { motion, useMotionValue } from 'motion/react'

export function SpaceshipCursor() {
  const engine = useRef<HTMLDivElement>(null)
  const plume = useRef<HTMLElement>(null)
  const spark = useRef<HTMLElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    const jet = engine.current
    const trail = plume.current
    const burst = spark.current
    if (!jet || !trail || !burst) return
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    let fade: Animation | undefined
    let flash: Animation | undefined

    const hide = () => {
      jet.hidden = true
      fade?.cancel()
      flash?.cancel()
    }

    const move = (event: PointerEvent) => {
      if (!mouse.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)
        || event.target.closest('input, textarea, [contenteditable="true"]')) {
        hide()
        return
      }
      // The nozzle is 27 SVG units from the hotspot, along the 45° axis.
      x.set(event.clientX + 19)
      y.set(event.clientY + 19)
      jet.hidden = false
      jet.classList.toggle('boost', !!event.target.closest('button'))
      if (event.type === 'pointerdown') {
        flash?.cancel()
        flash = burst.animate(
          [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.8)', opacity: 0 }],
          { duration: 200, easing: 'ease-out' },
        )
      } else {
        if (!fade) {
          fade = trail.animate(
            [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(.15)', opacity: 0 }],
            { duration: 250, easing: 'ease-out' },
          )
        } else {
          fade.currentTime = 0
          fade.play()
        }
      }
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', move)
    window.addEventListener('blur', hide)
    document.addEventListener('pointerleave', hide)
    document.addEventListener('visibilitychange', hide)
    mouse.addEventListener('change', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('blur', hide)
      document.removeEventListener('pointerleave', hide)
      document.removeEventListener('visibilitychange', hide)
      mouse.removeEventListener('change', hide)
      hide()
    }
  }, [x, y])

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-clip" aria-hidden="true">
      <motion.div ref={engine} className="ship-engine absolute top-0 left-0 size-0" hidden style={{ x, y, rotate: 45 }}>
        <i ref={plume} />
        <b ref={spark} />
      </motion.div>
    </div>
  )
}
