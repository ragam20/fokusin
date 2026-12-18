import { iconButton, panel } from '@/components/ui/styles'
import { useRef, useState } from 'react'
import { DropdownMenu as Menu } from 'radix-ui'
import { ArrowRight, Check, ChevronDown, CircleCheck, Ellipsis, ListChecks, Pencil, Plus, Timer, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion, useIsPresent, usePresenceData } from 'motion/react'
import { useStore, task } from '@/app/store'
import type { Task } from '../store/model'
import { EmptyOrbit } from './empty-orbit'

const selectedRow = `sticky top-0 z-10 rounded-[14px] border border-accent/46 px-1.5 pt-[13px] stacked:relative
  bg-[linear-gradient(115deg,color-mix(in_srgb,var(--accent)_12%,#061528),#0b192e_90%)]
  shadow-[inset_0_1px_0_#ffffff0d,0_6px_12px_#030b1b55]`

const addButtonStyle = `flex-none rounded-[9px] text-accent bg-[color-mix(in_srgb,var(--accent)_10%,#07182c)] border
  border-accent/32 size-9 hover:text-[#041322] hover:bg-accent stacked:w-10 tiny:w-[34px]`

const menuItem = `flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-[14px] last:text-[#ff99a8]
  data-highlighted:bg-[#bce2ff1a] data-highlighted:outline-none stacked:h-11`

function TaskCheck({ item }: { item: Task }) {
  // Keep the check visible as the row fades into the collapsed Completed group.
  const present = useIsPresent()
  const completed: Task[] | undefined = usePresenceData()
  const checked = item.completed || (!present && completed?.some((t) => t.id === item.id))
  return (
    <button className="h-11 w-9 flex-none rounded-lg text-quiet hover:text-accent stacked:w-10" aria-label={(item.completed ? 'Reopen ' : 'Complete ') + item.title}
      onClick={() => task('toggle', item.id)}>
      <span className="
        grid size-[19px] place-items-center rounded-full border-[1.5px] data-[checked=true]:border-0
        data-[checked=true]:bg-success data-[checked=true]:text-[#041427]
      " data-checked={!!checked}>
        {checked && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <motion.path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
          </svg>
        )}
      </span>
    </button>
  )
}

export function TaskPanel() {
  const tasks = useStore((s) => s.tasks)
  const activeId = useStore((s) => s.activeId)
  const [editing, setEditing] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const addButton = useRef<HTMLButtonElement>(null)
  const pending = tasks.filter((t) => !t.completed)
  const completed = tasks.filter((t) => t.completed)
  const active = pending.find((t) => t.id === activeId)
  const empty = tasks.length === 0

  function closeEditor() {
    setEditing(null)
    addButton.current?.focus()
  }

  function form(t?: Task) {
    return (
      <form
        className="
          flex shrink-0 items-center gap-1 rounded-[13px] border border-[#84caff4d] bg-[#041023b8] p-[5px]
          text-quiet focus-within:border-accent
          focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_9%,transparent)] [&>svg]:ml-[7px]
          [&>svg]:flex-none
        "
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.currentTarget.reset()
            closeEditor()
          }
        }}
        onSubmit={(e) => {
          e.preventDefault()
          const title = String(new FormData(e.currentTarget).get('title')).trim()
          if (!title) return
          void task('save', t?.id, title)
          closeEditor()
        }}
      >
        {empty && <Plus size={18} aria-hidden="true" />}
        <input className="flex-1 border-0 bg-transparent p-1.5 text-[14px] outline-none placeholder:text-[#99aec7] stacked:text-[16px]"
          autoFocus={!empty}
          aria-label="Task title"
          placeholder={empty ? 'Add your first task...' : 'What are you working on?'}
          name="title"
          required
          pattern=".*\S.*"
          defaultValue={t?.title}
        />
        <button type="submit" aria-label="Save task" className={`${addButtonStyle} stacked:h-11 [&_svg]:w-[17px]`}>
          {empty ? <ArrowRight /> : <Check />}
        </button>
        {!empty && (
          <button type="button" aria-label="Cancel edit" className={`${iconButton} h-9! stacked:h-11!`} onClick={closeEditor}>
            <X />
          </button>
        )}
      </form>
    )
  }

  function row(t: Task) {
    const selected = t.id === activeId
    return (
      <motion.li
        layout="position"
        layoutId={t.id}
        key={t.id}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ layout: { duration: 0.3, ease: 'easeOut' } }}
        className={`block pb-2.5 [overflow-wrap:anywhere] ${selected ? selectedRow : 'pt-2.5'}`}
        data-active={selected}
      >
        {selected && <div className="
          mb-[5px] ml-[13px] flex items-center gap-[9px] font-mono text-[11px] font-semibold
          tracking-[.11em] text-accent uppercase
        "><i className="size-[7px] rounded-full bg-current shadow-[0_0_8px_currentColor]" /> Active task</div>}
        {editing === t.id ? form(t) : (
          <div className="flex items-center gap-1">
            <TaskCheck item={t} />
            <div className="grow min-w-0">
              {t.completed ? (
                <s className="text-quiet">{t.title}</s>
              ) : (
                <button className="
                  block w-full rounded py-1 text-left font-medium hover:bg-transparent hover:text-accent
                  aria-pressed:line-clamp-2 aria-pressed:text-[16px] aria-pressed:font-semibold
                  stacked:aria-pressed:line-clamp-none
                " title={t.title} aria-pressed={selected}
                  onClick={() => task('select', t.id)}>
                  {t.title}
                </button>
              )}
              <small className="my-0.5">
                <Timer size={14} />
                {t.completedPomodoros} session{t.completedPomodoros === 1 ? '' : 's'}
              </small>
            </div>
            <Menu.Root modal={false}>
              <Menu.Trigger className={`${iconButton} data-[state=open]:bg-[#ffffff12] data-[state=open]:text-accent [&_svg]:w-5!`} aria-label={'Actions for ' + t.title}>
                <Ellipsis />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content className="
                  z-[45] min-w-[142px] origin-(--radix-dropdown-menu-content-transform-origin)
                  animate-[task-pop_.16s_ease-out] rounded-[13px] border border-[#345171] bg-[#0c1a2f]
                  p-[5px] shadow-[0_12px_30px_#0007] [&_svg]:w-4
                " align="end" sideOffset={4} collisionPadding={8}>
                  <Menu.Item className={menuItem} onSelect={() => setEditing(t.id)}><Pencil /> Edit</Menu.Item>
                  <Menu.Item className={menuItem} onSelect={() => task('delete', t.id)}><Trash2 /> Delete</Menu.Item>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </div>
        )}
      </motion.li>
    )
  }

  return (
    <aside data-empty={empty} aria-label="Tasks" className={`${panel} flex min-h-[214px] max-h-[max(380px,70svh-140px)] flex-col py-4 data-[empty=true]:min-h-[clamp(350px,48svh,500px)] stacked:min-h-0! stacked:max-h-none [&>form]:mt-3`}>
      <div className="flex min-h-10 shrink-0 items-center justify-between border-b border-line pb-3">
        <h2 className="gap-[9px] text-[21px]">
          <ListChecks className="text-accent" size={22} /> Tasks {!empty && <span className="
            rounded-lg border border-line bg-[#b0c6fe12] px-2 py-0.5 font-mono text-[13px] font-normal
            tracking-normal text-[#b3c9e3]
          ">{pending.length}</span>}
        </h2>
        {!empty && (
          <button className={addButtonStyle} ref={addButton} aria-label="New task"
            onClick={() => setEditing('new')}>
            <Plus size={20} />
          </button>
        )}
      </div>
      {empty ? (
        <div className="my-auto pt-[22px] pb-2 text-center [&>form]:mt-6">
          <EmptyOrbit />
          <h3>What’s your focus?</h3>
          <p className="mt-[5px]">Add a task to get started.</p>
          {form()}
        </div>
      ) : (
        <>
          {editing === 'new' && form()}
          <motion.ul layoutScroll className="
            -mx-1.5 mt-3 overflow-y-auto px-1.5 pb-1 [scrollbar-width:thin]
            [scrollbar-color:#32506b_transparent] has-[[data-active=true]]:scroll-pt-[136px]
            stacked:overflow-visible stacked:scroll-pt-0!
            [&_li[data-active=false]+li[data-active=false]]:border-t
            [&_li[data-active=false]+li[data-active=false]]:border-line
          ">
            <AnimatePresence initial={false} custom={completed}>
              {active && row(active)}
              {pending.filter((t) => t !== active).map(row)}
            </AnimatePresence>
            {completed.length > 0 && (
              <li className="border-t border-line">
                <button className="
                  h-11 w-full rounded-lg px-2 text-[14px] text-quiet [&>svg:first-child]:text-success
                  [&>svg:last-child]:ml-auto [&>svg:last-child]:transition-transform
                  aria-expanded:[&>svg:last-child]:rotate-180
                " aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                  <CircleCheck size={17} /> Completed ({completed.length}) <ChevronDown size={17} />
                </button>
                {expanded && (
                  <ul>
                    <AnimatePresence initial={false}>{completed.map(row)}</AnimatePresence>
                  </ul>
                )}
              </li>
            )}
          </motion.ul>
        </>
      )}
    </aside>
  )
}
