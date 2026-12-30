import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, PartyPopper } from 'lucide-react'
import { loveStory } from '../../config/loveStory'
import { useFeedback } from '../../lib/hooks'
import { STARS_TO_WIN, useStoryStore } from '../../store/useStoryStore'
import { ChapterHeader } from '../ui'

type FallingStar = { id: number, x: number, y: number, speed: number }
type Pop = { id: number, x: number, y: number }

const BASKET_MIN = 8
const BASKET_MAX = 92
const clampBasket = (value: number) => Math.max(BASKET_MIN, Math.min(BASKET_MAX, value))

function wishFor(score: number) {
  const copy = loveStory.storyCopy.gameMessages
  if (score >= STARS_TO_WIN) return copy.complete
  if (score >= 7) return copy.later
  if (score >= 4) return copy.middle
  if (score >= 1) return copy.first
  return copy.default
}

export function StarGame() {
  const score = useStoryStore((state) => state.score)
  const addStar = useStoryStore((state) => state.addStar)
  const feedback = useFeedback()
  const done = score >= STARS_TO_WIN
  const [stars, setStars] = useState<FallingStar[]>([])
  const [pops, setPops] = useState<Pop[]>([])
  const [basket, setBasket] = useState(50)
  const [touched, setTouched] = useState(false)
  const areaRef = useRef<HTMLDivElement>(null)
  const starsRef = useRef<FallingStar[]>([])
  const basketRef = useRef(50)
  const nextId = useRef(0)
  const pressed = useRef(false)

  const moveBasketTo = useCallback((value: number) => {
    const next = clampBasket(value)
    basketRef.current = next
    setBasket(next)
  }, [])

  const catchStar = useCallback((star: FallingStar) => {
    if (useStoryStore.getState().score >= STARS_TO_WIN) return
    starsRef.current = starsRef.current.filter((item) => item.id !== star.id)
    setStars(starsRef.current)
    setPops((list) => [...list, { id: star.id, x: star.x, y: Math.min(star.y, 86) }])
    window.setTimeout(() => setPops((list) => list.filter((pop) => pop.id !== star.id)), 650)
    addStar()
    feedback(600 + useStoryStore.getState().score * 30)
  }, [addStar, feedback])

  // On short screens, bring the whole play area (including the basket) above the sticky action bar.
  useEffect(() => {
    if (useStoryStore.getState().score >= STARS_TO_WIN) return
    const timer = window.setTimeout(() => {
      const area = areaRef.current
      if (!area || area.getBoundingClientRect().bottom <= window.innerHeight - 140) return
      area.scrollIntoView({ block: 'end', behavior: 'smooth' })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (done) return
    let raf = 0
    let last = performance.now()
    let sinceSpawn = 700
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      sinceSpawn += dt * 1000
      let list = starsRef.current.map((star) => ({ ...star, y: star.y + dt * star.speed }))
      if (sinceSpawn > 1100 && list.length < 5) {
        list = [...list, { id: nextId.current++, x: 8 + Math.random() * 84, y: -6, speed: 17 + Math.random() * 8 }]
        sinceSpawn = 0
      }
      const caught = list.find((star) => star.y > 76 && star.y < 96 && Math.abs(star.x - basketRef.current) < 12)
      starsRef.current = list.filter((star) => star.y < 104 && star !== caught)
      setStars(starsRef.current)
      if (caught) catchStar(caught)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done, catchStar])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if ((event.target as HTMLElement | null)?.closest('input, [role="dialog"]')) return
      event.preventDefault()
      moveBasketTo(basketRef.current + (event.key === 'ArrowLeft' ? -7 : 7))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moveBasketTo])

  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = areaRef.current?.getBoundingClientRect()
    if (!rect) return
    moveBasketTo(((event.clientX - rect.left) / rect.width) * 100)
    if (!touched) setTouched(true)
  }

  return (
    <div className="star-game">
      <ChapterHeader
        index={3}
        title={<>Catch the <em>moments.</em></>}
        description="Drag anywhere in the sky to guide the heart, or simply tap a falling star. There's no timer and no way to lose."
        task={<><span className="task-count">{score}/{STARS_TO_WIN}</span> stars caught</>}
      />

      <div className="game-layout">
        <div className="game-card">
          <div
            ref={areaRef}
            className={`game-sky ${done ? 'is-done' : ''}`}
            onPointerDown={(event) => { pressed.current = true; followPointer(event) }}
            onPointerMove={(event) => { if (pressed.current || event.pointerType === 'mouse') followPointer(event) }}
            onPointerUp={() => { pressed.current = false }}
            onPointerCancel={() => { pressed.current = false }}
            onPointerLeave={() => { pressed.current = false }}
            role="application"
            aria-label="Star catching game. Use left and right arrow keys to move the heart, or tap a star."
          >
            <span className="game-moon" aria-hidden="true" />
            {!done && stars.map((star) => (
              <button key={star.id} className="falling-star" type="button" style={{ left: `${star.x}%`, top: `${star.y}%` }} onPointerDown={(event) => event.stopPropagation()} onClick={() => catchStar(star)} aria-label="Catch this star" tabIndex={-1}>✦</button>
            ))}
            {pops.map((pop) => <span key={pop.id} className="star-pop" style={{ left: `${pop.x}%`, top: `${pop.y}%` }} aria-hidden="true">+1</span>)}
            <div className="star-basket" style={{ left: `${basket}%` }} aria-hidden="true">♥</div>
            {!touched && !done && <p className="game-hint" aria-hidden="true">Drag here or tap a star</p>}
            {done && (
              <motion.div className="game-complete" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
                <PartyPopper size={30} />
                <strong>All {STARS_TO_WIN} stars caught!</strong>
                <span>You caught every star, Pumpkin, but somehow you stole my heart too. ♥</span>
              </motion.div>
            )}
          </div>
          <div className="game-footer">
            <button className="icon-button game-nudge" type="button" onClick={() => moveBasketTo(basketRef.current - 10)} aria-label="Move heart left" disabled={done}><ChevronLeft size={22} /></button>
            <div className="star-meter" role="progressbar" aria-valuemin={0} aria-valuemax={STARS_TO_WIN} aria-valuenow={score} aria-label="Stars caught">
              {Array.from({ length: STARS_TO_WIN }, (_, index) => <span key={index} className={index < score ? 'is-on' : ''}>✦</span>)}
            </div>
            <button className="icon-button game-nudge" type="button" onClick={() => moveBasketTo(basketRef.current + 10)} aria-label="Move heart right" disabled={done}><ChevronRight size={22} /></button>
          </div>
        </div>

        <aside className="wish-card" aria-live="polite">
          <span className="wish-label">A little wish</span>
          <p>{wishFor(score)}</p>
        </aside>
      </div>
    </div>
  )
}
