import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { loveStory } from '../../config/loveStory'
import { useFeedback } from '../../lib/hooks'
import { useStoryStore } from '../../store/useStoryStore'
import { ChapterHeader } from '../ui'

const lifts = [18, 52, 8, 40, 24]

export function Garden() {
  const finds = useStoryStore((state) => state.gardenFinds)
  const discover = useStoryStore((state) => state.discoverGarden)
  const feedback = useFeedback()
  const total = loveStory.hiddenMessages.length
  const allFound = finds.length === total

  const reveal = (index: number) => {
    if (finds.includes(index)) return
    discover(index)
    feedback(620 + finds.length * 60)
  }

  return (
    <div className="garden">
      <ChapterHeader
        index={2}
        title={<>A garden full <em>of little reasons.</em></>}
        description="Five glowing lanterns are hiding a reason each. Tap them all to continue."
        task={<><span className="task-count">{finds.length}/{total}</span> reasons found</>}
      />

      <div className="garden-scene">
        <div className="garden-decor" aria-hidden="true">
          <span className="garden-moon" />
          <span className="garden-hill hill-back" />
          <span className="garden-hill hill-front" />
          <span className="firefly f1" /><span className="firefly f2" /><span className="firefly f3" /><span className="firefly f4" />
        </div>
        <div className="lantern-row">
          {loveStory.hiddenMessages.map((message, index) => {
            const found = finds.includes(index)
            return (
              <button
                key={message}
                type="button"
                className={`lantern ${found ? 'is-found' : ''}`}
                style={{ '--lift': `${lifts[index % lifts.length]}px` } as CSSProperties}
                onClick={() => reveal(index)}
                aria-pressed={found}
                aria-label={found ? `Reason ${index + 1}, found` : `Lantern ${index + 1}, tap to reveal a reason`}
              >
                <span className="lantern-string" aria-hidden="true" />
                <span className="lantern-glow" aria-hidden="true">{found ? <Heart size={18} fill="currentColor" /> : '✦'}</span>
              </button>
            )
          })}
        </div>
      </div>

      <ol className="reasons-list" aria-live="polite">
        {loveStory.hiddenMessages.map((message, index) => {
          const found = finds.includes(index)
          return (
            <li key={message} className={found ? 'is-found' : ''}>
              <span className="reason-index" aria-hidden="true">{index + 1}</span>
              <AnimatePresence mode="wait" initial={false}>
                {found
                  ? <motion.span key="found" className="reason-text" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{message}</motion.span>
                  : <motion.span key="hidden" className="reason-placeholder" exit={{ opacity: 0 }}>Hidden in lantern {index + 1}</motion.span>}
              </AnimatePresence>
            </li>
          )
        })}
      </ol>

      {allFound && <motion.p className="success-note" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{loveStory.storyCopy.gardenComplete} ✧</motion.p>}
    </div>
  )
}
