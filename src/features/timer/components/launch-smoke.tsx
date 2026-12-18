import { motion } from 'motion/react'

const jets = {
  Start: { duration: 0.9, reach: 1, opacity: 0.95 },
  Resume: { duration: 0.6, reach: 0.78, opacity: 0.8 },
  Pause: { duration: 0.75, reach: 0.52, opacity: 0.55 },
}

export type LaunchAction = keyof typeof jets

// Stagger the wisps and vary their paths so the plume curls as it spreads.
const wisps = [
  { x: 68, y: 26, size: 1.2 },
  { x: 48, y: 33, size: 1.32 },
  { x: 55, y: 23, size: 1 },
  { x: 32, y: 27, size: 1.15 },
  { x: 19, y: 16, size: 0.85 },
]

export function LaunchSmoke({ action, onFinish }: { action: LaunchAction; onFinish: () => void }) {
  const { duration, reach, opacity } = jets[action]
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 group-data-[reduced=true]/app:hidden"
      initial={{ opacity }}
      animate={{ opacity: [opacity, opacity, 0] }}
      transition={{ duration, times: [0, 0.45, 1] }}
      onAnimationComplete={onFinish}
    >
      {[-1, 1].map((side) => (
        <span key={side} className="absolute bottom-1 left-4 last:right-4 last:left-auto phone:scale-[0.65]">
          {wisps.map(({ x, y, size }, i) => {
            const delay = duration * i * 0.06
            const dx = side * x * reach
            const dy = y * reach
            return (
              <motion.span
                key={i}
                className="launch-vapor absolute -left-[22px] -top-4 h-8 w-11"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 1, 0.65, 0],
                  x: [0, dx * 0.32, dx * 0.72, dx],
                  y: [0, dy * 0.6, dy, dy * 0.8],
                  scale: [0.12, 0.55, size, size * 1.65],
                  rotate: [side * 35, side * 25, 0, side * -25],
                }}
                transition={{ delay, duration: duration - delay, ease: 'linear', times: [0, 0.18, 0.54, 1] }}
              />
            )
          })}
        </span>
      ))}
    </motion.span>
  )
}
