import { useMemo, useRef, useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { ArrowDown, ArrowUp, Check, FileMusic, GripVertical, Heart, Link, Pencil, Trash2, X } from 'lucide-react'
import { ListContent, ListToggle } from '@/components/ui/collapsible-list'
import { primaryButton, secondaryButton } from '@/components/ui/styles'
import { id } from '@/lib/values'
import { ambient, append, fileData, parseLinks, usePlayback, useRadio, type Track } from '../store/radio'
import { play, remove, toggle } from '../utils/player'

export function favorite(track: Track) {
  const { queue } = useRadio.getState()
  if (!queue.some(t => t.id === track.id)) append([{ ...track, favorite: true }])
  else useRadio.setState({ queue: queue.map(t => t.id === track.id ? { ...t, favorite: !t.favorite } : t) })
}

function Row({ track, draggable }: { track: Track; draggable: boolean }) {
  const controls = useDragControls()
  const { current, queue } = useRadio()
  const failed = usePlayback(s => s.failed.includes(track.id))
  const [edit, setEdit] = useState(false)
  const [title, setTitle] = useState(track.title)
  const index = queue.findIndex(t => t.id === track.id)
  function move(by: number) {
    const copy = queue.slice()
    copy.splice(index, 1)
    copy.splice(index + by, 0, track)
    useRadio.setState({ queue: copy })
  }
  return (
    <Reorder.Item value={track} dragListener={false} dragControls={controls} className={`
      relative flex min-h-11 items-center rounded-xl px-1 text-sm [&_button]:min-h-9 [&_button]:min-w-8
      [&_button]:rounded-lg ${current === track.id ? 'bg-[#123047]/20 text-accent' : 'bg-[#0b1729]/8'}
    `}>
      {edit ? <form className="flex w-full items-center" onSubmit={e => {
        e.preventDefault()
        if (!title.trim()) return
        useRadio.setState({ queue: queue.map(t => t.id === track.id ? { ...t, title: title.trim(), needsTitle: false } : t) })
        setEdit(false)
      }}>
        <input aria-label="Track name" autoFocus className="flex-1" value={title} onChange={e => setTitle(e.target.value)} />
        <button aria-label="Save name"><Check size={15}/></button>
        <button type="button" aria-label="Cancel rename" onClick={() => setEdit(false)}><X size={15}/></button>
      </form> : <>
        {draggable && <span aria-hidden className="cursor-grab touch-none p-1 text-quiet" onPointerDown={e => controls.start(e)}>
          <GripVertical size={15}/>
        </span>}
        <button className="min-w-0 flex-1 justify-start px-1" title={track.title}
          onClick={() => {
            if (index < 0) append([track])
            if (current === track.id) toggle()
            else void play(track.id)
          }}>
          <span className="truncate">{track.title}</span>
          {track.kind === 'youtube' && <span className="shrink-0 text-xs text-quiet">YouTube</span>}
          {failed && <span className="text-xs text-amber-300">Failed</span>}
        </button>
        <button aria-label={`Favorite ${track.title}`} aria-pressed={!!track.favorite} onClick={() => favorite(track)}>
          <Heart size={15} className={track.favorite ? 'fill-accent text-accent' : 'text-quiet'}/>
        </button>
        {index >= 0 && <>
          {draggable && <div className="sr-only focus-within:not-sr-only">
            <button disabled={!index} aria-label="Move up" onClick={() => move(-1)}><ArrowUp size={14}/></button>
            <button disabled={index === queue.length - 1} aria-label="Move down" onClick={() => move(1)}><ArrowDown size={14}/></button>
          </div>}
          <button aria-label={`Rename ${track.title}`} onClick={() => { setTitle(track.title); setEdit(true) }}><Pencil size={14}/></button>
          <button aria-label={`Remove ${track.title}`} onClick={() => remove(track)}><Trash2 size={14}/></button>
        </>}
      </>}
    </Reorder.Item>
  )
}

export function Library({ expanded }: { expanded: boolean }) {
  const queue = useRadio(s => s.queue)
  const [tab, setTab] = useState(queue.length ? 'Queue' : 'Ambient')
  const [listOpen, setListOpen] = useState(true)
  const [adding, setAdding] = useState(false)
  const [input, setInput] = useState('')
  const picker = useRef<HTMLInputElement>(null)
  const [saving, setSaving] = useState(false)
  const rows = tab === 'Queue' ? queue : tab === 'Favorites' ? queue.filter(t => t.favorite)
    : ambient.map(a => queue.find(t => t.id === a.id) ?? a)
  const { tracks, errors } = useMemo(() => parseLinks(input.trim().replace(/\s+/g, '\n'), queue), [input, queue])
  function addToQueue(items: Track[]) {
    append(items)
    setTab('Queue')
    setListOpen(true)
  }
  async function importFiles(files: File[]) {
    setSaving(true)
    const added: Track[] = []
    const failed: string[] = []
    for (const file of files) {
      const key = id()
      try {
        await fileData(key, 'put', file)
        added.push({ id: key, title: file.name, kind: 'file' })
      } catch { failed.push(file.name) }
    }
    if (added.length) addToQueue(added)
    usePlayback.setState({ warning: failed.length ? `Check available storage. Couldn't save: ${failed.join(', ')}` : '' })
    setSaving(false)
  }
  if (adding) return <form className="grid gap-3" onSubmit={e => {
    e.preventDefault()
    if (!tracks.length) return
    addToQueue(tracks)
    setInput('')
    setAdding(false)
  }}>
    <label className="text-sm">YouTube, audio or radio URL
      <input autoFocus type="text" inputMode="url" spellCheck={false} className="mt-2 block h-11 w-full text-sm"
        placeholder="Paste one or more HTTPS links" value={input} onChange={e => setInput(e.target.value)}
        onPaste={e => {
          const text = e.clipboardData.getData('text/plain')
          if (!/[\r\n]/.test(text)) return
          e.preventDefault()
          const field = e.currentTarget
          field.setRangeText(text.replace(/[\r\n]+/g, ' '))
          setInput(field.value)
        }} />
    </label>
    {!!errors.length && <div className="max-h-28 overflow-auto text-xs text-amber-200">
      {errors.map(e => <div key={e.line}>Link {e.line} · {e.message}</div>)}
    </div>}
    <div className="flex justify-end gap-2">
      <button type="button" className={secondaryButton} onClick={() => setAdding(false)}>Cancel</button>
      <button disabled={!tracks.length} className={`${primaryButton} disabled:opacity-40`}>
        {tracks.length > 1 ? `Add ${tracks.length} to queue` : 'Add to queue'}
      </button>
    </div>
  </form>
  return <>
    <div className="flex items-center justify-between border-b border-line text-sm narrow:text-xs">
      {['Queue', 'Favorites', 'Ambient'].map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}
        className="h-10 border-b-2 border-transparent px-2 text-quiet aria-pressed:border-accent aria-pressed:text-accent phone:px-1">
        {t}{t === 'Queue' && ` (${queue.length})`}
      </button>)}
      <ListToggle list="music" open={listOpen} onToggle={() => setListOpen(!listOpen)} />
    </div>
    <ListContent list="music" open={listOpen}>
      {rows.length ? <Reorder.Group key={tab} axis="y" values={rows} layoutScroll
        onReorder={queue => useRadio.setState({ queue })} className={`mt-3 space-y-1 ${expanded ? '' : 'max-h-40 overflow-auto'}`}>
        {rows.map(t => <Row key={t.id} track={t} draggable={tab === 'Queue'}/>)}
      </Reorder.Group> : <p className="mt-5 mb-2 text-center">{tab === 'Queue' ? 'Add music or choose an ambient sound.' : 'Tap a heart to save a favorite.'}</p>}
    </ListContent>
    <div className="mt-3 grid grid-cols-2 gap-2">
      <button className={secondaryButton} onClick={() => setAdding(true)}><Link size={15}/>Add links</button>
      <button className={secondaryButton} disabled={saving} onClick={() => picker.current?.click()}>
        <FileMusic size={16}/>{saving ? 'Saving…' : 'Local files'}
      </button>
      <input ref={picker} type="file" hidden multiple accept="audio/*,.flac,.ogg,.m4a" onChange={e => {
        void importFiles(Array.from(e.target.files ?? []))
        e.target.value = ''
      }}/>
    </div>
  </>
}
