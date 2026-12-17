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
          className="dialog"
        >
          {children}
          <Primitive.Close aria-label={closeLabel} className="close icon">
            <X />
          </Primitive.Close>
        </motion.div>
      </Primitive.Content>
    </Primitive.Portal>
  )
}
