import { id, natural } from '@/lib/values'
export interface Task {
  id: string
  title: string
  completed: boolean
  completedPomodoros: number
  createdAt: number
}
export interface Tasks {
  tasks: Task[]
  activeId: string | null
}
export function taskSlice(input?: Partial<Tasks>): Tasks {
  const seen = new Set<string>()
  const tasks: Task[] = Array.isArray(input?.tasks)
    ? input.tasks.filter((t) => {
        if (
          !t ||
          !t.id ||
          typeof t.id !== 'string' ||
          seen.has(t.id) ||
          typeof t.title !== 'string' ||
          !t.title.trim() ||
          typeof t.completed !== 'boolean' ||
          !natural(t.createdAt) ||
          !natural(t.completedPomodoros)
        )
          return false
        seen.add(t.id)
        return true
      })
    : []
  return {
    tasks,
    activeId: tasks.find((t) => !t.completed && t.id === input?.activeId)?.id ?? null,
  }
}
export function reorder(tasks: Task[], completed: boolean, orderedIds: string[]): Task[] {
  // Use the latest task data and ignore stale orders if group membership changed in another tab.
  const group = new Map(tasks.filter((t) => t.completed === completed).map((t) => [t.id, t]))
  if (group.size !== orderedIds.length) return tasks
  const result = tasks.slice()
  let next = 0
  for (const [index, t] of tasks.entries()) {
    if (t.completed !== completed) continue
    const item = group.get(orderedIds[next++])
    if (!item) return tasks
    result[index] = item
    group.delete(item.id)
  }
  return result
}
export type TaskAction = 'save' | 'toggle' | 'delete' | 'select' | 'credit' | 'resetSessions'
export function edit(
  { tasks, activeId }: Tasks,
  action: TaskAction,
  key?: string,
  value = '',
): Tasks {
  const title = value.trim()
  if (action === 'save' && title && !key) {
    const task = { id: id(), title, completed: false, completedPomodoros: 0, createdAt: Date.now() }
    return { tasks: [...tasks, task], activeId: activeId ?? task.id }
  }
  const target = tasks.find((t) => t.id === key)
  if (!target) return { tasks, activeId }
  if (action === 'select' && !target.completed) activeId = activeId === key ? null : target.id
  if (action === 'toggle' || action === 'delete') {
    const remaining = tasks.filter((t) => t !== target)
    if (action === 'toggle') remaining.push({ ...target, completed: !target.completed })
    return { tasks: remaining, activeId: activeId === key ? null : activeId }
  }
  return {
    activeId,
    tasks: tasks.map((t) => {
      if (t !== target) return t
      if (action === 'save' && title) return { ...t, title }
      if (action === 'resetSessions') return { ...t, completedPomodoros: 0 }
      if (action === 'credit' && !t.completed)
        return { ...t, completedPomodoros: t.completedPomodoros + 1 }
      return t
    }),
  }
}
