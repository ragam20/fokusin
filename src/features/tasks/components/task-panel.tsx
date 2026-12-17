import { useState } from 'react'
import { Check, Plus, Pencil, Trash2, X, Timer, ListChecks } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { useStore, task } from '@/app/store'
import type { Task } from '../store/model'
import { EmptyOrbit } from './empty-orbit'

export function TaskPanel() {
  const tasks = useStore((s) => s.tasks)
  const activeId = useStore((s) => s.activeId)
  const [editing, setEditing] = useState<string | null>(null)
  const pending = tasks.filter((t) => !t.completed),
    completed = tasks.filter((t) => t.completed)
  function form(t?: Task) {
    return (
      <form
        className="editor"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setEditing(null)
        }}
        onSubmit={(e) => {
          e.preventDefault()
          const title = String(new FormData(e.currentTarget).get('title')).trim()
          if (!title) return
          void task('save', t?.id, title)
          setEditing(null)
        }}
      >
        <input
          autoFocus
          aria-label="Task title"
          placeholder="What are you working on?"
          name="title"
          required
          pattern=".*\S.*"
          defaultValue={t?.title}
        />
        <button aria-label="Save task" className="icon">
          <Check />
        </button>
        <button
          type="button"
          aria-label="Cancel edit"
          className="icon"
          onClick={() => setEditing(null)}
        >
          <X />
        </button>
      </form>
    )
  }
  function row(t: Task) {
    const selected = t.id === activeId
    return (
      <motion.li
        layout
        layoutId={t.id}
        key={t.id}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className={selected ? 'selected' : ''}
      >
        {editing === t.id ? (
          form(t)
        ) : (
          <>
            <button
              className="check"
              aria-label={(t.completed ? 'Reopen ' : 'Complete ') + t.title}
              onClick={() => task('toggle', t.id)}
            >
              <span>
                {t.completed && (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <motion.path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="2"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  </svg>
                )}
              </span>
            </button>
            <div className="grow min-w-0">
              {t.completed ? (
                <s>{t.title}</s>
              ) : (
                <button
                  className="title"
                  aria-pressed={selected}
                  onClick={() => task('select', t.id)}
                >
                  {t.title}
                </button>
              )}
              <small>
                <Timer size={14} />
                {t.completedPomodoros} session{t.completedPomodoros === 1 ? '' : 's'}
              </small>
            </div>
            <button
              className="icon"
              aria-label={'Edit ' + t.title}
              onClick={() => setEditing(t.id)}
            >
              <Pencil />
            </button>
            <button
              className="icon"
              aria-label={'Delete ' + t.title}
              onClick={() => task('delete', t.id)}
            >
              <Trash2 />
            </button>
          </>
        )}
      </motion.li>
    )
  }
  return (
    <aside aria-label="Tasks">
      <div className="task-heading">
        <h2>
          <ListChecks size={22} /> Tasks <span>{pending.length}</span>
        </h2>
        <button className="add icon" aria-label="New task" onClick={() => setEditing('new')}>
          <Plus />
        </button>
      </div>
      {editing === 'new' && form()}
      {!tasks.length && !editing && (
        <div className="empty">
          <EmptyOrbit />
          <h3>No tasks yet</h3>
          <p>Add a task to track your focus sessions.</p>
          <button className="create" onClick={() => setEditing('new')}>
            <Plus size={17} />
            Add task
          </button>
        </div>
      )}
      <ul>
        <AnimatePresence>{pending.map(row)}</AnimatePresence>
      </ul>
      {completed.length > 0 && (
        <>
          <h3 className="done">Completed</h3>
          <ul>
            <AnimatePresence>{completed.map(row)}</AnimatePresence>
          </ul>
        </>
      )}
    </aside>
  )
}
