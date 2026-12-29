import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, RotateCcw, Sparkles } from 'lucide-react'
import { loveStory } from '../../config/loveStory'
import { fireConfetti } from '../../lib/effects'
import { useFeedback, useMotionOff } from '../../lib/hooks'
import { useStoryStore } from '../../store/useStoryStore'
import { ChapterHeader } from '../ui'

export function Letter({ onReplay }: { onReplay: () => void }) {
  const letterOpen = useStoryStore((state) => state.letterOpen)
  const setLetterOpen = useStoryStore((state) => state.setLetterOpen)
  const feedback = useFeedback()
  const motionOff = useMotionOff()
  const [surprise, setSurprise] = useState(false)
  const paragraphs = loveStory.finalLetter.split('\n\n')

  const open = () => { setLetterOpen(true); feedback(560) }
  const showSurprise = () => { setSurprise(true); feedback(880); if (!motionOff) fireConfetti(true) }

  return (
    <div className="letter">
      <ChapterHeader
        index={6}
        title={<>A little note <em>from my heart.</em></>}
        description={letterOpen ? loveStory.storyCopy.letterIntroOpen : loveStory.storyCopy.letterIntroClosed}
      />

      <AnimatePresence mode="wait" initial={false}>
        {!letterOpen ? (
          <motion.div key="envelope" className="envelope-stage" exit={{ opacity: 0, y: -10 }}>
            <button className="envelope" type="button" onClick={open} aria-label="Open the letter">
              <span className="envelope-flap" aria-hidden="true" />
              <span className="envelope-seal" aria-hidden="true">♥</span>
            </button>
            <button className="btn btn-primary" type="button" onClick={open}><Mail size={18} /> Open your letter</button>
          </motion.div>
        ) : (
          <motion.article key="paper" className="letter-paper" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionOff ? 0 : 0.5 }}>
            <p className="paper-tag">For you, with love</p>
            {paragraphs.map((paragraph, index) => (
              <motion.p key={`${index}-${paragraph.slice(0, 12)}`} initial={motionOff ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + index * 0.12, duration: 0.4 }}>{paragraph}</motion.p>
            ))}
            <p className="signature">With love,<br /><em>{loveStory.myName}</em></p>
          </motion.article>
        )}
      </AnimatePresence>

      {letterOpen && (
        <div className="letter-actions">
          <button className="btn btn-primary" type="button" onClick={showSurprise}><Sparkles size={18} /> One more surprise</button>
          <button className="btn btn-ghost" type="button" onClick={onReplay}><RotateCcw size={16} /> Replay our story</button>
        </div>
      )}

      <AnimatePresence>
        {surprise && (
          <motion.div className="surprise" initial={{ opacity: 0, scale: 0.94, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
            <span className="surprise-heart" aria-hidden="true">♥</span>
            <p>{loveStory.storyCopy.finalSurprise}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
