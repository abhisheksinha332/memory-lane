import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { Check, Lock, X } from 'lucide-react'
import { chapterNames, chapterSubtitles } from '../config/loveStory'
import { useMotionOff } from '../lib/hooks'

export function ChapterHeader({ index, title, description, task }: { index: number, title: ReactNode, description: string, task?: ReactNode }) {
  return (
    <header className="chapter-header">
      <p className="eyebrow">Chapter {index} · {chapterNames[index]}</p>
      <h1>{title}</h1>
      <p className="chapter-description">{description}</p>
      {task && <p className="task-chip">{task}</p>}
    </header>
  )
}

const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), audio[controls], [tabindex]:not([tabindex="-1"])'

/** Accessible dialog: bottom sheet on phones (swipe the handle down to close), centered card on larger screens. */
export function Overlay({ open, onClose, labelledBy, className = '', closeLabel = 'Close', children }: { open: boolean, onClose: () => void, labelledBy: string, className?: string, closeLabel?: string, children: ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const dragControls = useDragControls()
  const motionOff = useMotionOff()

  useEffect(() => { closeRef.current = onClose }, [onClose])

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current
      const target = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel?.querySelector<HTMLElement>(focusableSelector)
      target?.focus({ preventScroll: true })
    }, 40)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current() }
      if (event.key !== 'Tab' || !panelRef.current) return
      const items = [...panelRef.current.querySelectorAll<HTMLElement>(focusableSelector)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previous?.focus?.({ preventScroll: true })
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionOff ? 0 : 0.2 }} onPointerDown={(event) => { if (event.target === event.currentTarget) closeRef.current() }}>
          <motion.div
            ref={panelRef}
            className={`overlay-panel ${className}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            initial={motionOff ? { opacity: 0 } : { opacity: 0, y: 48 }}
            animate={{ opacity: 1, y: 0 }}
            exit={motionOff ? { opacity: 0 } : { opacity: 0, y: 48 }}
            transition={motionOff ? { duration: 0 } : { type: 'spring', damping: 32, stiffness: 340 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => { if (info.offset.y > 90 || info.velocity.y > 500) closeRef.current() }}
          >
            <div className="sheet-handle" onPointerDown={(event) => dragControls.start(event)} aria-hidden="true"><span /></div>
            <button className="overlay-close icon-button" type="button" onClick={() => closeRef.current()} aria-label={closeLabel}><X size={20} /></button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Switch({ checked, onChange, label, description, icon }: { checked: boolean, onChange: (next: boolean) => void, label: string, description?: string, icon?: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="setting-row" onClick={() => onChange(!checked)}>
      {icon && <span className="setting-icon">{icon}</span>}
      <span className="setting-copy"><strong>{label}</strong>{description && <small>{description}</small>}</span>
      <span className={`switch ${checked ? 'is-on' : ''}`} aria-hidden="true"><span /></span>
    </button>
  )
}

export function ChapterList({ chapter, unlocked, onSelect }: { chapter: number, unlocked: number, onSelect: (index: number) => void }) {
  return (
    <ol className="chapter-list">
      {chapterNames.map((name, index) => {
        const available = index <= unlocked
        const current = index === chapter
        const done = index < unlocked && !current
        return (
          <li key={name}>
            <button type="button" className={`chapter-item ${current ? 'is-current' : ''} ${done ? 'is-done' : ''}`} disabled={!available} aria-current={current ? 'step' : undefined} onClick={() => onSelect(index)}>
              <span className="chapter-index" aria-hidden="true">{done ? <Check size={14} strokeWidth={3} /> : available ? index + 1 : <Lock size={13} />}</span>
              <span className="chapter-text">
                <strong>{name}</strong>
                <small>{available ? chapterSubtitles[index] : 'Finish the chapter before to unlock'}</small>
              </span>
              <span className="sr-only">{current ? '(current chapter)' : done ? '(completed)' : available ? '' : '(locked)'}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
