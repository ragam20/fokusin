import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { iconButton } from './styles'

type ListProps = { list: 'task' | 'music'; open: boolean }

export function ListToggle({ list, open, onToggle }: ListProps & { onToggle: () => void }) {
  const label = `${open ? 'Collapse' : 'Expand'} ${list} list`
  return (
    <button type="button" aria-label={label} title={label} aria-expanded={open} aria-controls={`${list}-list`}
      className={`${iconButton} hover:text-accent [&_svg]:transition-transform aria-expanded:[&_svg]:rotate-180`}
      onClick={onToggle}>
      <ChevronDown />
    </button>
  )
}

export function ListContent({ list, open, children }: ListProps & { children: ReactNode }) {
  return (
    <div id={`${list}-list`} data-list-open={open} inert={!open} className={`grid shrink-0 duration-200 ${open
      ? 'grid-rows-[1fr] transition-[grid-template-rows,opacity]'
      : 'invisible grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,visibility]'}`}>
      <div className="min-h-0 min-w-0 overflow-clip [overflow-clip-margin:5px]">{children}</div>
    </div>
  )
}
