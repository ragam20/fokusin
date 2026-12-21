export const panel = `relative min-w-0 rounded-[24px] border border-line [--color-line:#a1caff1a]
  bg-[linear-gradient(125deg,#1424401a,#0a132626_48%,#0a142420)] px-6
  backdrop-blur-[6px] [text-shadow:0_1px_3px_#020617e6,0_0_6px_#02061799] compact:px-4 stacked:px-5
  phone:rounded-[19px] phone:px-4`

export const iconButton = `flex-none rounded-[9px] text-quiet [&_svg]:w-[17px] w-9 h-10 stacked:w-10 stacked:h-11 tiny:w-[34px]`

export const secondaryButton = `h-[42px] rounded-xl border border-line bg-glass px-4 text-[14px] font-medium text-copy
  hover:border-[#7594b8] hover:bg-[#14243b] hover:text-white`

export const headerButton = `${secondaryButton} stacked:w-[42px] stacked:px-0 stacked:[&_span]:hidden`

export const primaryButton = `h-11 rounded-xl bg-[linear-gradient(110deg,color-mix(in_srgb,var(--accent),white_26%),var(--accent))]
  px-[22px] font-heading text-[16px] font-[650] text-[#03131b]
  hover:[background:color-mix(in_srgb,var(--accent),white_36%)] hover:text-[#050810]
  hover:shadow-[0_0_36px_color-mix(in_srgb,var(--accent)_45%,transparent)]`
