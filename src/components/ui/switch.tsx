import { Switch as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'
export function Switch(props: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root data-slot="switch" className="h-6 w-[41px] justify-start rounded-full bg-[#41516a] p-[3px] data-[state=checked]:bg-accent" {...props}>
      <Primitive.Thumb className="
        size-[18px] rounded-full bg-white transition-transform duration-200
        data-[state=checked]:translate-x-[17px] data-[state=checked]:bg-[#06101d]
      " data-slot="switch-thumb" />
    </Primitive.Root>
  )
}
