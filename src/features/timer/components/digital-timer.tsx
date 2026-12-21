import { AnimatePresence, motion } from 'motion/react'
import './digital-timer.css'

function FlipDigit({ digit, reduced }: { digit: string; reduced: boolean }) {
  return (
    <span className="flip-digit">
      {reduced ? digit : (
        <AnimatePresence initial={false}>
          <motion.span key={`top-${digit}`} className="flip-top"
            exit={{ rotateX: -90, zIndex: 1, backgroundColor: '#192c45' }}
            transition={{ duration: 0.14, ease: 'easeIn', zIndex: { duration: 0 }, backgroundColor: { duration: 0 } }}>
            <span>{digit}</span>
          </motion.span>
          <motion.span key={`bottom-${digit}`} className="flip-bottom"
            initial={{ rotateX: 90, backgroundColor: '#0d1b31' }} animate={{ rotateX: 0, backgroundColor: '#0d1b3100' }}
            transition={{ delay: 0.14, duration: 0.14, ease: 'easeOut', backgroundColor: { delay: 0.28, duration: 0 } }}
            exit={{ opacity: 0, transition: { delay: 0.28, duration: 0 } }}>
            <span>{digit}</span>
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  )
}

type Props = { display: string; progress: number; flip: boolean; reduced: boolean }

export function DigitalTimer({ display, progress, flip, reduced }: Props) {
  return (
    <span className={flip ? 'digital-timer flip' : 'digital-timer'} aria-hidden="true">
      <span className="flex items-center">
        {display.split('').map((digit, i) => digit === ':'
          ? <span key={i} className="text-accent">:</span>
          : flip ? <FlipDigit key={i} digit={digit} reduced={reduced} /> : <span key={i}>{digit}</span>)}
      </span>
      <span className="digital-track">
        <span style={{ width: `${progress * 100}%` }} />
      </span>
    </span>
  )
}
