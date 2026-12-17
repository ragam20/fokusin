import { Switch as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'
export function Switch(props: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root data-slot="switch" className="switch" {...props}>
      <Primitive.Thumb data-slot="switch-thumb" />
    </Primitive.Root>
  )
}
