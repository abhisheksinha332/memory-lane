import { AnimatePresence, motion } from 'framer-motion'
import { Gift, Heart } from 'lucide-react'
import { loveStory } from '../../config/loveStory'
import { fireConfetti } from '../../lib/effects'
import { useFeedback, useMotionOff } from '../../lib/hooks'
import { useStoryStore } from '../../store/useStoryStore'
import { ChapterHeader } from '../ui'

export function LittleThings() {
  const giftOpen = useStoryStore((state) => state.giftOpen)
  const setGiftOpen = useStoryStore((state) => state.setGiftOpen)
  const opened = useStoryStore((state) => state.openedHearts)
  const openHeart = useStoryStore((state) => state.openHeart)
  const feedback = useFeedback()
  const motionOff = useMotionOff()
  const total = loveStory.appreciationMessages.length
  const allOpen = opened.length === total

  const openGift = () => { setGiftOpen(true); feedback(520); if (!motionOff) fireConfetti(true) }
  const reveal = (index: number) => {
    if (opened.includes(index)) return
    openHeart(index)
    feedback(640 + opened.length * 40)
  }

  return (
    <div className="little-things">
      <ChapterHeader
        index={4}
        title={<>A small box <em>of big feelings.</em></>}
        description={`Inside are ${total} little notes — each one is a thing I adore about you.`}
        task={giftOpen ? <><span className="task-count">{opened.length}/{total}</span> notes opened</> : <>Start by opening the gift</>}
      />

      <AnimatePresence mode="wait" initial={false}>
        {!giftOpen ? (
          <motion.div key="gift" className="gift-stage" exit={{ opacity: 0, scale: 0.9 }}>
            <button type="button" className="gift-box" onClick={openGift} aria-label="Open the gift box">
              <span className="gift-lid" aria-hidden="true" />
              <span className="gift-body" aria-hidden="true"><Heart size={26} fill="currentColor" /></span>
              <span className="gift-ribbon" aria-hidden="true" />
            </button>
            <button className="btn btn-primary" type="button" onClick={openGift}><Gift size={18} /> Open your gift</button>
          </motion.div>
        ) : (
          <motion.ol key="notes" className="note-grid" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {loveStory.appreciationMessages.map((message, index) => {
              const isOpen = opened.includes(index)
              return (
                <li key={message}>
                  <button type="button" className={`note-card ${isOpen ? 'is-open' : ''}`} onClick={() => reveal(index)} aria-pressed={isOpen} aria-label={isOpen ? message : `Little note ${index + 1}, tap to open`}>
                    <AnimatePresence mode="wait" initial={false}>
                      {isOpen
                        ? <motion.span key="open" className="note-message" initial={{ opacity: 0, rotateX: -70 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ duration: motionOff ? 0 : 0.35 }}><Heart size={16} fill="currentColor" />{message}</motion.span>
                        : <motion.span key="closed" className="note-closed" exit={{ opacity: 0, rotateX: 70 }} transition={{ duration: motionOff ? 0 : 0.2 }}><span className="note-number">{index + 1}</span>Tap to open</motion.span>}
                    </AnimatePresence>
                  </button>
                </li>
              )
            })}
          </motion.ol>
        )}
      </AnimatePresence>

      {allOpen && <motion.p className="success-note" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{loveStory.storyCopy.appreciationEnding[0]} <em>{loveStory.storyCopy.appreciationEnding[1]}</em></motion.p>}
    </div>
  )
}
