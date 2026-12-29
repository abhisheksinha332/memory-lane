import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PartyPopper, RotateCcw } from 'lucide-react'
import { loveStory } from '../../config/loveStory'
import { fireConfetti } from '../../lib/effects'
import { useFeedback, useMotionOff } from '../../lib/hooks'
import { useStoryStore } from '../../store/useStoryStore'
import { ChapterHeader } from '../ui'

const COUNTDOWN_SECONDS = 5
const targetDate = new Date(loveStory.celebrationDate).getTime()
const pad = (value: number) => String(value).padStart(2, '0')

export function NewYear() {
  const celebrated = useStoryStore((state) => state.celebrated)
  const setCelebrated = useStoryStore((state) => state.setCelebrated)
  const feedback = useFeedback()
  const motionOff = useMotionOff()
  const [now, setNow] = useState(() => Date.now())
  const [countdown, setCountdown] = useState<number | null>(null)
  const remaining = Math.max(0, targetDate - now)
  const beforeNewYear = remaining > 0

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (countdown === null) return
    const id = window.setTimeout(() => {
      if (countdown <= 1) {
        setCountdown(null)
        setCelebrated(true)
        feedback(880)
        if (!motionOff) { fireConfetti(); window.setTimeout(() => fireConfetti(true), 450) }
      } else {
        setCountdown(countdown - 1)
        feedback(520 + (COUNTDOWN_SECONDS - countdown) * 40)
      }
    }, 1000)
    return () => window.clearTimeout(id)
  }, [countdown, setCelebrated, feedback, motionOff])

  const start = () => { setCelebrated(false); setCountdown(COUNTDOWN_SECONDS); feedback(520) }

  const blocks = [
    { value: Math.floor(remaining / 86400000), label: 'Days' },
    { value: Math.floor(remaining % 86400000 / 3600000), label: 'Hours' },
    { value: Math.floor(remaining % 3600000 / 60000), label: 'Minutes' },
    { value: Math.floor(remaining % 60000 / 1000), label: 'Seconds' },
  ]

  return (
    <div className={`new-year ${celebrated ? 'is-celebrating' : ''}`}>
      <ChapterHeader
        index={5}
        title={celebrated ? <>Happy New <em>Year 2027.</em></> : <>Hello, <em>2027.</em></>}
        description={celebrated ? loveStory.storyCopy.newYearTogether : loveStory.storyCopy.newYearIntro}
      />

      <div className="countdown-card">
        <div className="skyline" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i key={index} />)}</div>
        {celebrated && <div className="fireworks" aria-hidden="true"><span /><span /><span /></div>}

        <AnimatePresence mode="wait" initial={false}>
          {countdown !== null ? (
            <motion.div key="count" className="countdown-big" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-live="assertive">
              <span className="countdown-label">Celebrating in</span>
              <motion.strong key={countdown} initial={motionOff ? false : { scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{countdown}</motion.strong>
            </motion.div>
          ) : celebrated ? (
            <motion.div key="done" className="celebration-message" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <PartyPopper size={34} />
              <p>{loveStory.storyCopy.newYearHope}</p>
              <button className="btn btn-ghost" type="button" onClick={start}><RotateCcw size={16} /> Celebrate again</button>
            </motion.div>
          ) : (
            <motion.div key="clock" className="countdown-live" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="countdown-label">{beforeNewYear ? 'Until midnight in India' : '2027 is here'}</span>
              {beforeNewYear && (
                <div className="time-grid" role="timer" aria-label={`${blocks.map((block) => `${block.value} ${block.label}`).join(', ')} until the New Year`}>
                  {blocks.map((block) => <div key={block.label} className="time-block"><strong>{pad(block.value)}</strong><span>{block.label}</span></div>)}
                </div>
              )}
              <button className="btn btn-primary btn-lg" type="button" onClick={start}><PartyPopper size={18} /> {beforeNewYear ? 'Celebrate now' : 'Start the celebration'}</button>
              <p className="fine-print">{beforeNewYear ? "No need to wait for midnight — a short countdown starts right away." : 'A short countdown, just for us.'}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
