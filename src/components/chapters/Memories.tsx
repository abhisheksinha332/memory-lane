import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react'
import { loveStory } from '../../config/loveStory'
import { useStoryStore } from '../../store/useStoryStore'
import { ChapterHeader, Overlay } from '../ui'

const total = loveStory.memories.length

function MemoryPhoto({ photo, title }: { photo?: string, title: string }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  return (
    <>
      {photo && !failed && (
        <img
          className={loaded ? '' : 'is-loading'}
          src={photo}
          alt={title}
          decoding="async"
          fetchPriority="high"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {(!photo || !loaded || failed) && (
        <span className="memory-media-empty">
          <ImageIcon size={28} />
          <small>{!photo ? 'Add a photo in loveStory.ts' : failed ? 'This photo could not be loaded.' : 'Loading photo...'}</small>
        </span>
      )}
    </>
  )
}

export function Memories({ onOpen }: { onOpen: (index: number) => void }) {
  const viewed = useStoryStore((state) => state.viewedMemories)
  return (
    <div className="memories">
      <ChapterHeader
        index={1}
        title={<>Where our <em>story began.</em></>}
        description="Six little moments along the way. Tap any card to open it — you can go in any order."
        task={<><span className="task-count">{viewed.length}/{total}</span> memories opened</>}
      />
      <ol className="memory-grid">
        {loveStory.memories.map((memory, index) => {
          const seen = viewed.includes(index)
          return (
            <li key={memory.title}>
              <button type="button" className={`memory-card ${seen ? 'is-seen' : ''}`} onClick={() => onOpen(index)}>
                <span className="memory-number" aria-hidden="true">{seen ? <Check size={16} strokeWidth={3} /> : String(index + 1).padStart(2, '0')}</span>
                <span className="memory-copy">
                  <small>{memory.date}</small>
                  <strong>{memory.title}</strong>
                </span>
                <span className="memory-open" aria-hidden="true">{seen ? 'Read again' : 'Open'} <ArrowRight size={14} /></span>
                <span className="sr-only">{seen ? '(already opened)' : ''}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function MemorySheet({ index, open, onClose, onNavigate }: { index: number, open: boolean, onClose: () => void, onNavigate: (index: number) => void }) {
  const memory = loveStory.memories[index]
  const isFirst = index === 0
  const isLast = index === total - 1

  useEffect(() => {
    if (!open) return
    const nextPhoto = loveStory.memories[index + 1]?.photo
    if (!nextPhoto) return
    const image = new Image()
    image.decoding = 'async'
    image.src = nextPhoto
  }, [index, open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && !isFirst) onNavigate(index - 1)
      if (event.key === 'ArrowRight' && !isLast) onNavigate(index + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, index, isFirst, isLast, onNavigate])

  return (
    <Overlay open={open} onClose={onClose} labelledBy="memory-title" className="memory-sheet" closeLabel="Close memory">
      <div className="memory-media">
        <MemoryPhoto key={index} photo={memory.photo} title={memory.title} />
        <span className="memory-badge">{index + 1} of {total}</span>
      </div>
      <div className="sheet-body">
        <p className="eyebrow">{memory.date}</p>
        <h2 id="memory-title">{memory.title}</h2>
        <p className="sheet-text">{memory.description}</p>
        <blockquote>“{memory.note}”</blockquote>
        {memory.audio && <audio className="memory-audio" controls preload="none" src={memory.audio}>Your browser does not support audio playback.</audio>}
      </div>
      <div className="sheet-actions">
        <button className="btn btn-ghost" type="button" onClick={() => onNavigate(index - 1)} disabled={isFirst}><ChevronLeft size={18} /> Previous</button>
        {isLast
          ? <button className="btn btn-primary" type="button" onClick={onClose} data-autofocus>Done <Check size={18} /></button>
          : <button className="btn btn-primary" type="button" onClick={() => onNavigate(index + 1)} data-autofocus>Next memory <ChevronRight size={18} /></button>}
      </div>
    </Overlay>
  )
}
