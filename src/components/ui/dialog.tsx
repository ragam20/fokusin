import { iconButton } from '@/components/ui/styles'
import { Dialog as Primitive } from 'radix-ui'
import { X } from 'lucide-react'
import { motion } from 'motion/react'
import type { ComponentProps } from 'react'
export const Dialog = Primitive.Root
export const DialogTrigger = Primitive.Trigger
export const DialogTitle = Primitive.Title
export const DialogClose = Primitive.Close
type DialogProps = ComponentProps<typeof Primitive.Content> & { closeLabel?: string }

export function DialogContent({ children, closeLabel = 'Close settings', ...props }: DialogProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm" />
      <Primitive.Content {...props} aria-describedby={undefined} asChild>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="
            fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[min(92vw,440px)] -translate-1/2 overflow-auto
            rounded-[20px] border border-[#354963] bg-[linear-gradient(140deg,#11223b,#091323_60%)] p-6
            shadow-[0_22px_80px_#010615aa] phone:p-[18px] [&_h2]:phone:text-[22px]
          "
        >
          {children}
          <Primitive.Close aria-label={closeLabel} className={`${iconButton} absolute top-[18px] right-5`}>
            <X />
          </Primitive.Close>
        </motion.div>
      </Primitive.Content>
    </Primitive.Portal>
  )
}
