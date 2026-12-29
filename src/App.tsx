import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, ArrowRight, AudioLines, Check, ChevronRight, Flower2, Heart, LockKeyhole, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { loveStory, chapterNames } from './config/loveStory'
import { useStoryStore } from './store/useStoryStore'
import './App.css'

const NightSky = lazy(() => import('./components/NightSky').then((module) => ({ default: module.NightSky })))

const chapterSubtitles = [
  'A tiny universe, made for you',
  'The first pages of our story',
  'A few little things I hope you know',
  'A soft little game, just for us',
  'The things that make you, you',
  'Our first New Year together',
  'One last thing from my heart',
]

function App() {
  const chapter = useStoryStore((state) => state.chapter)
  const unlocked = useStoryStore((state) => state.unlocked)
  const gardenFinds = useStoryStore((state) => state.gardenFinds)
  const openedHearts = useStoryStore((state) => state.openedHearts)
  const score = useStoryStore((state) => state.score)
  const soundOn = useStoryStore((state) => state.soundOn)
  const volume = useStoryStore((state) => state.volume)
  const setChapter = useStoryStore((state) => state.setChapter)
  const advance = useStoryStore((state) => state.advance)
  const replay = useStoryStore((state) => state.replay)
  const setSound = useStoryStore((state) => state.setSound)
  const setVolume = useStoryStore((state) => state.setVolume)
  const reducedMotion = useReducedMotion()
  const [memoryIndex, setMemoryIndex] = useState<number | null>(null)
  const [boxOpen, setBoxOpen] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [celebrated, setCelebrated] = useState(false)
  const [surprise, setSurprise] = useState(false)
  const [clock, setClock] = useState(() => Date.now())
  const [entered, setEntered] = useState(chapter > 0)
  const [skipAnimations, setSkipAnimations] = useState(false)
  const motionOff = Boolean(reducedMotion) || skipAnimations
  const audioRef = useRef<HTMLAudioElement>(null)
  const musicFadeRef = useRef<number | undefined>(undefined)
  const targetDate = new Date('2027-01-01T00:00:00+05:30').getTime()
  const beforeNewYear = clock < targetDate

  useEffect(() => {
    const id = window.setInterval(() => setClock(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: motionOff ? 'auto' : 'smooth' })
  }, [chapter, motionOff])

  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) {
      setCountdown(null)
      setCelebrated(true)
      if (!motionOff) fireConfetti()
      return
    }
    const id = window.setTimeout(() => setCountdown((value) => value === null ? null : value - 1), 1000)
    return () => window.clearTimeout(id)
  }, [countdown, motionOff])

  const playChime = useCallback(() => {
    if (!soundOn) return
    try {
      const AudioContextClass = window.AudioContext
      if (!AudioContextClass) return
      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(660, context.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.18)
      gain.gain.setValueAtTime(Math.max(0.001, volume * 0.055), context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.42)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 0.44)
      window.setTimeout(() => void context.close(), 600)
    } catch { /* Sound is optional; interactions remain available without it. */ }
  }, [soundOn, volume])

  const fadeMusic = useCallback((target: number, pauseAtEnd = false) => {
    const audio = audioRef.current
    if (!audio) return
    if (musicFadeRef.current !== undefined) window.clearInterval(musicFadeRef.current)
    const start = audio.volume
    const startedAt = performance.now()
    musicFadeRef.current = window.setInterval(() => {
      const amount = Math.min(1, (performance.now() - startedAt) / 900)
      audio.volume = start + (target - start) * amount
      if (amount >= 1) {
        if (musicFadeRef.current !== undefined) window.clearInterval(musicFadeRef.current)
        musicFadeRef.current = undefined
        if (pauseAtEnd) audio.pause()
      }
    }, 30)
  }, [])

  const startMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !loveStory.backgroundMusic) return
    if (musicFadeRef.current !== undefined) window.clearInterval(musicFadeRef.current)
    audio.volume = 0
    void audio.play().then(() => fadeMusic(volume)).catch(() => undefined)
  }, [fadeMusic, volume])

  const startStory = () => {
    setEntered(true)
    playChime()
    if (soundOn) startMusic()
    advance()
  }

  const goNext = () => { playChime(); advance() }
  const goPrevious = () => setChapter(Math.max(0, chapter - 1))
  const jumpTo = (index: number) => { if (index <= unlocked) setChapter(index) }
  const startCountdown = () => { setCelebrated(false); setCountdown(10); playChime() }
  const openSurprise = () => { setSurprise(true); if (!motionOff) fireConfetti(true); playChime() }

  const letterOpen = useStoryStore((state) => state.letterOpen)
  useEffect(() => {
    if (chapter === 6 && letterOpen) window.scrollTo({ top: 0, behavior: motionOff ? 'auto' : 'smooth' })
  }, [chapter, letterOpen, motionOff])

  const canContinue = chapter === 0 || chapter === 1 || chapter === 2 && gardenFinds.length === loveStory.hiddenMessages.length || chapter === 3 && score >= 10 || chapter === 4 && openedHearts.length === loveStory.appreciationMessages.length || chapter === 5 && celebrated || chapter === 6
  const progress = ((chapter + 1) / chapterNames.length) * 100

  return (
    <main className={`experience ${skipAnimations ? 'skip-animations' : ''}`} style={{ '--rose': loveStory.theme.primaryColor, '--lavender': loveStory.theme.secondaryColor } as CSSProperties}>
      <Suspense fallback={<div className="sky-lazy-fallback" aria-hidden="true" />}><NightSky showMoon={chapter === 0} staticMode={motionOff} /></Suspense>
      <div className="ambient-glow ambient-glow-a" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-b" aria-hidden="true" />
      {loveStory.backgroundMusic && <audio ref={audioRef} src={loveStory.backgroundMusic} loop preload="none" />}

      <div className="app-shell">
        <header className="topbar">
          <button className="brand" type="button" onClick={() => jumpTo(0)} aria-label="Return to the beginning">
            <span className="brand-mark"><Heart size={15} fill="currentColor" /></span>
            <span>our little <em>forever</em></span>
          </button>
          <div className="topbar-right">
            <span className="edition">A NEW YEAR STORY <i>·</i> 2027</span>
            <button className={`motion-toggle ${skipAnimations ? 'is-on' : ''}`} type="button" aria-pressed={skipAnimations} onClick={() => setSkipAnimations((value) => !value)}>{skipAnimations ? 'Animations off' : 'Skip animations'}</button>
            <div className="sound-control">
              <button className="icon-button sound-toggle" type="button" aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'} onClick={() => { const next = !soundOn; setSound(next); if (next && entered) startMusic(); else if (!next) fadeMusic(0, true); if (next) playChime() }}>
                {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
              </button>
              <label className="volume-wrap" aria-label="Sound volume">
                <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => { const next = Number(event.target.value); setVolume(next); if (audioRef.current && !audioRef.current.paused) fadeMusic(next) }} />
              </label>
            </div>
          </div>
        </header>

        <div className="story-layout">
          <aside className="chapter-rail" aria-label="Story chapters">
            <div className="rail-topline"><span>YOUR STORY</span><span>0{Math.min(chapter + 1, 7)} / 07</span></div>
            <nav>
              {chapterNames.map((name, index) => {
                const available = index <= unlocked
                return (
                  <button key={name} type="button" className={`rail-item ${chapter === index ? 'active' : ''} ${available ? 'available' : 'locked'}`} disabled={!available} onClick={() => jumpTo(index)} aria-current={chapter === index ? 'step' : undefined}>
                    <span className="rail-number">{available && index < unlocked ? <Check size={12} /> : available ? `0${index + 1}` : <LockKeyhole size={11} />}</span>
                    <span className="rail-name">{name}</span>
                    {chapter === index && <ChevronRight size={14} className="rail-chevron" />}
                  </button>
                )
              })}
            </nav>
            <div className="rail-foot"><span className="tiny-star">✦</span><span>made with<br />a little extra love</span></div>
          </aside>

          <section className="story-stage" aria-live="polite">
            <div className="stage-progress">
              <div className="progress-copy flex items-center justify-between"><span>CHAPTER 0{chapter + 1}</span><span>{chapterSubtitles[chapter]}</span></div>
              <div className="progress-track"><motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: motionOff ? 0 : 0.6, ease: 'easeOut' }} /></div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={chapter} className="chapter-screen" initial={motionOff ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={motionOff ? { opacity: 0 } : { opacity: 0, y: -10, filter: 'blur(3px)' }} transition={{ duration: motionOff ? 0 : 0.38 }}>
                {chapter === 0 && <Invitation entered={entered} onBegin={startStory} />}
                {chapter === 1 && <Memories onOpen={setMemoryIndex} />}
                {chapter === 2 && <MemoryGarden onSound={playChime} />}
                {chapter === 3 && <CatchTheStars onSound={playChime} />}
                {chapter === 4 && <LittleThings opened={boxOpen} setOpened={setBoxOpen} onSound={playChime} />}
                {chapter === 5 && <NewYear beforeNewYear={beforeNewYear} remaining={Math.max(0, targetDate - clock)} countdown={countdown} celebrated={celebrated} onStart={startCountdown} />}
                {chapter === 6 && <LoveLetter onSurprise={openSurprise} onReplay={() => { replay(); setEntered(false); setBoxOpen(false); setMemoryIndex(null); setCelebrated(false); setSurprise(false) }} surprise={surprise} />}
              </motion.div>
            </AnimatePresence>

            {chapter !== 0 && (
              <footer className="stage-footer">
                <button className="back-link" onClick={goPrevious} type="button"><ArrowLeft size={15} /> Back a chapter</button>
                <span className="footer-note"><Sparkles size={13} /> Your story is unfolding</span>
                {chapter < 6 ? <button className="button-primary next-button" type="button" onClick={goNext} disabled={!canContinue}>{chapter === 5 ? 'One last surprise' : chapter === 4 ? 'On to our New Year' : chapter === 3 ? 'Unlock your surprise' : chapter === 2 ? 'Keep going' : 'Continue our story'} <ArrowRight size={15} /></button> : <span className="end-note">a little memory to keep ♡</span>}
              </footer>
            )}
            {chapter === 0 && <div className="welcome-meta"><span><AudioLines size={13} /> SOUND IS OPTIONAL</span><span>TAKE YOUR TIME · TAP TO EXPLORE</span></div>}
          </section>
        </div>
        <div className="bottom-ornament" aria-hidden="true"><span />✧<span /></div>
      </div>

      <AnimatePresence>
        {memoryIndex !== null && <MemoryModal index={memoryIndex} onClose={() => setMemoryIndex(null)} />}
      </AnimatePresence>
    </main>
  )
}

function ChapterIntro({ eyebrow, title, description }: { eyebrow: string, title: ReactNode, description: string }) {
  return <div className="chapter-intro"><p className="eyebrow"><span />{eyebrow}</p><h1>{title}</h1><p className="chapter-description">{description}</p></div>
}

function Invitation({ entered, onBegin }: { entered: boolean, onBegin: () => void }) {
  return (
    <div className="invitation-screen">
      <div className="hero-art" aria-hidden="true">
        <div className="hero-halo halo-one" /><div className="hero-halo halo-two" />
        <div className="hero-moon"><div className="moon-crater crater-one" /><div className="moon-crater crater-two" /><div className="moon-crater crater-three" /></div>
        <span className="hero-heart heart-one">♥</span><span className="hero-heart heart-two">♥</span><span className="hero-heart heart-three">✧</span>
        <span className="hero-spark spark-one">✦</span><span className="hero-spark spark-two">✧</span><span className="hero-spark spark-three">✦</span>
        <div className="hero-orbit" />
      </div>
      <p className="eyebrow hero-eyebrow"><span /> A LITTLE UNIVERSE, JUST FOR YOU <span /></p>
      <h1 className="hero-title">Hey, <em>{loveStory.girlfriendName}.</em></h1>
      <p className="hero-lede">{loveStory.storyCopy.invitationLead[0]}<br className="desktop-break" /> {loveStory.storyCopy.invitationLead[1]}</p>
      <p className="hero-question">{loveStory.storyCopy.invitationPrompt}</p>
      <button className="button-primary begin-button" type="button" onClick={onBegin}>{entered ? 'Continue our story' : 'Begin our story'} <span>✧</span></button>
      <p className="hero-footnote"><span>✧</span> best enjoyed at your own pace <span>✧</span></p>
    </div>
  )
}

function Memories({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <div className="memories-screen">
      <div className="section-heading-row">
        <ChapterIntro eyebrow="CHAPTER ONE · THE BEGINNING" title={<>Where our<br /><em>story began.</em></>} description="Six little places along the way. Tap one to revisit it, then fill in the details that belong to us." />
        <div className="memory-stat"><span>02</span><small>MONTHS<br />OF US</small><i>♡</i></div>
      </div>
      <div className="memory-path" aria-label="Our story timeline">
        <div className="path-line" />
        {loveStory.memories.map((memory, index) => <button className={`memory-stop memory-stop-${index + 1}`} type="button" key={memory.title} onClick={() => onOpen(index)} aria-label={`Open memory: ${memory.title}`}>
          <span className="memory-orb"><span>{String(index + 1).padStart(2, '0')}</span><i>✦</i></span><span className="memory-stop-copy"><small>{memory.date}</small><strong>{memory.title}</strong></span>
        </button>)}
      </div>
      <p className="path-hint"><span>↗</span> Pick any glowing memory to open its little card</p>
    </div>
  )
}

function MemoryModal({ index, onClose }: { index: number, onClose: () => void }) {
  const memory = loveStory.memories[index]
  return <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="presentation">
    <motion.div className="memory-modal glass-card" initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 8, scale: 0.98 }} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="memory-title">
      <button className="modal-close" type="button" onClick={onClose} aria-label="Close memory">×</button>
      <div className="memory-photo-placeholder">{memory.photo ? <img src={memory.photo} alt="A memory together" /> : <span>✧</span>}<i>OUR LITTLE STORY</i></div>
      <p className="eyebrow">A LITTLE MEMORY <span className="modal-date">{memory.date}</span></p>
      <h2 id="memory-title">{memory.title}</h2><p className="modal-description">{memory.description}</p>
      <blockquote>“{memory.note}”</blockquote>
      {memory.audio && <audio className="memory-audio" controls preload="none" src={memory.audio}>Your browser does not support audio playback.</audio>}
      <button className="text-button" onClick={onClose} type="button">Keep wandering <ArrowRight size={14} /></button>
    </motion.div>
  </motion.div>
}

function MemoryGarden({ onSound }: { onSound: () => void }) {
  const finds = useStoryStore((state) => state.gardenFinds)
  const discover = useStoryStore((state) => state.discoverGarden)
  const allFound = finds.length === loveStory.hiddenMessages.length
  return <div className="garden-screen">
    <ChapterIntro eyebrow="CHAPTER TWO · THE ENCHANTED GARDEN" title={<>A garden full<br /><em>of little reasons.</em></>} description="Wander softly. There are five glowing keepsakes tucked among the stars." />
    <div className="garden-panel">
      <div className="garden-landscape" aria-hidden="true"><div className="garden-moon" /><div className="garden-pathway" /><div className="garden-tree tree-left">♣</div><div className="garden-tree tree-right">♣</div><div className="garden-fountain"><span>⌁</span></div><div className="garden-fireflies">✦　·　✧　·　✦</div></div>
      <div className="garden-objects">
        {loveStory.hiddenMessages.map((message, index) => <button key={message} type="button" className={`garden-object garden-object-${index + 1} ${finds.includes(index) ? 'found' : ''}`} onClick={() => { discover(index); onSound() }} aria-label={finds.includes(index) ? `Discovered: ${message}` : `Discover hidden message ${index + 1}`}>
          <span className="garden-object-glow">{finds.includes(index) ? '♥' : '✧'}</span><span className="garden-message">{finds.includes(index) ? message : 'tap to discover'}</span>
        </button>)}
      </div>
      <div className="garden-counter"><Flower2 size={14} /> LITTLE REASONS FOUND <strong>{finds.length}<i> / {loveStory.hiddenMessages.length}</i></strong></div>
      {allFound && <motion.p className="garden-complete" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{loveStory.storyCopy.gardenComplete} <span>✧</span></motion.p>}
    </div>
  </div>
}

type FallingStar = { id: number, x: number, y: number }
function CatchTheStars({ onSound }: { onSound: () => void }) {
  const score = useStoryStore((state) => state.score)
  const addStar = useStoryStore((state) => state.addStar)
  const [stars, setStars] = useState<FallingStar[]>([])
  const [basket, setBasket] = useState(50)
  const laneRef = useRef<HTMLDivElement>(null)
  const starsRef = useRef<FallingStar[]>([])
  const nextId = useRef(0)
  const basketRef = useRef(50)
  const lastCatch = useRef(0)
  const scoreRef = useRef(score)
  scoreRef.current = score
  const catchStar = useCallback((id: number) => {
    if (scoreRef.current >= 10) return
    starsRef.current = starsRef.current.filter((star) => star.id !== id)
    setStars(starsRef.current)
    scoreRef.current += 1
    addStar()
    onSound()
  }, [addStar, onSound])

  useEffect(() => {
    if (score >= 10) return
    const spawn = window.setInterval(() => {
      starsRef.current = [...starsRef.current, { id: nextId.current++, x: 8 + Math.random() * 84, y: 0 }].slice(-5)
      setStars(starsRef.current)
    }, 1250)
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.min(0.06, (now - last) / 1000)
      last = now
      frame += 1
      if (frame % 2 === 0) {
        const moved = starsRef.current.map((star) => ({ ...star, y: star.y + elapsed * 24 }))
        const caught = moved.find((star) => star.y > 82 && Math.abs(star.x - basketRef.current) < 13 && now - lastCatch.current > 280)
        starsRef.current = moved.filter((star) => star.y <= 104 && star.id !== caught?.id)
        setStars(starsRef.current)
        if (caught) { lastCatch.current = now; catchStar(caught.id) }
      }
      raf = requestAnimationFrame(tick)
    }
    let raf = requestAnimationFrame(tick)
    return () => { window.clearInterval(spawn); cancelAnimationFrame(raf) }
  }, [score, catchStar])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const direction = event.key === 'ArrowLeft' ? -1 : 1
      const next = Math.max(8, Math.min(92, basketRef.current + direction * 7))
      basketRef.current = next
      setBasket(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const moveBasket = (event: PointerEvent<HTMLDivElement>) => {
    const rect = laneRef.current?.getBoundingClientRect()
    if (!rect) return
    const next = Math.max(8, Math.min(92, ((event.clientX - rect.left) / rect.width) * 100))
    basketRef.current = next
    setBasket(next)
  }
  return <div className="game-screen">
    <ChapterIntro eyebrow="CHAPTER THREE · A LITTLE GAME" title={<>Catch the<br /><em>moments.</em></>} description="Drag or use the arrow keys to guide your heart, or tap a falling star to catch it. Take your time; they are in no hurry." />
    <div className="game-layout">
      <div className="game-card">
        <div className="game-card-top"><span><span className="live-dot" /> A SOFT LITTLE GAME</span><span>NO TIMER · NO WRONG WAY</span></div>
        <div className="game-sky" ref={laneRef} onPointerMove={moveBasket} onPointerDown={moveBasket} aria-label="Move your pointer or drag to guide the heart basket">
          <div className="game-cloud cloud-a" /><div className="game-cloud cloud-b" /><span className="game-moon" />
          {stars.map((star) => <button key={star.id} className="falling-star" type="button" style={{ left: `${star.x}%`, top: `${star.y}%` }} onClick={() => catchStar(star.id)} aria-label="Catch this star">✦</button>)}
          <div className="star-basket" style={{ left: `${basket}%` }}><span>♡</span><i /></div>
          <div className="game-hint">drag to guide your heart <span>✧</span></div>
        </div>
        <div className="game-score-row"><div><span className="score-label">GOLDEN STARS</span><strong>{String(score).padStart(2, '0')} <i>/ 10</i></strong></div><div className="star-progress" aria-label={`${score} of 10 stars collected`}>{Array.from({ length: 10 }, (_, index) => <span key={index} className={index < score ? 'collected' : ''}>✦</span>)}</div></div>
      </div>
      <div className="game-note"><div className="note-star">✦</div><span className="note-overline">A LITTLE WISH</span><p>{score >= 10 ? loveStory.storyCopy.gameMessages.complete : score >= 7 ? loveStory.storyCopy.gameMessages.later : score >= 4 ? loveStory.storyCopy.gameMessages.middle : score >= 1 ? loveStory.storyCopy.gameMessages.first : loveStory.storyCopy.gameMessages.default}</p><span className="note-divider">✧　✧　✧</span></div>
    </div>
  </div>
}

function LittleThings({ opened, setOpened, onSound }: { opened: boolean, setOpened: (opened: boolean) => void, onSound: () => void }) {
  const hearts = useStoryStore((state) => state.openedHearts)
  const markHeart = useStoryStore((state) => state.openHeart)
  const allFound = hearts.length === loveStory.appreciationMessages.length
  return <div className="little-things-screen">
    <ChapterIntro eyebrow="CHAPTER FOUR · THE LITTLE THINGS" title={<>A small box<br /><em>of big feelings.</em></>} description="There are eight little notes tucked inside. Each one is a thing I adore about you." />
    <div className={`gift-scene ${opened ? 'gift-open' : ''}`}>
      <div className="gift-rays" aria-hidden="true" />
      {!opened ? <button type="button" className="gift-box" onClick={() => { setOpened(true); onSound() }} aria-label="Open the glowing gift box"><span className="gift-lid" /><span className="gift-body"><i /><b>♡</b></span><span className="gift-bow">✧</span></button> : <div className="heart-cloud">
        {loveStory.appreciationMessages.map((message, index) => <button key={message} type="button" className={`appreciation-heart heart-position-${index + 1} ${hearts.includes(index) ? 'revealed' : ''}`} onClick={() => { markHeart(index); onSound() }}><span className="heart-icon">{hearts.includes(index) ? '♥' : '♡'}</span><span className="appreciation-label">{hearts.includes(index) ? message : 'a little thing'}</span></button>)}
      </div>}
      {!opened && <div className="gift-copy"><span>SEALED WITH A KISS</span><p>There is a little something<br />inside for you.</p><button className="text-button" type="button" onClick={() => { setOpened(true); onSound() }}>Open your gift <ArrowRight size={14} /></button></div>}
      {opened && <div className="heart-counter"><Heart size={13} /> {hearts.length} OF {loveStory.appreciationMessages.length} LITTLE NOTES OPENED</div>}
    </div>
    {allFound && <motion.p className="appreciation-finish" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{loveStory.storyCopy.appreciationEnding[0]}<br /><em>{loveStory.storyCopy.appreciationEnding[1]}</em></motion.p>}
  </div>
}

function NewYear({ beforeNewYear, remaining, countdown, celebrated, onStart }: { beforeNewYear: boolean, remaining: number, countdown: number | null, celebrated: boolean, onStart: () => void }) {
  const days = Math.floor(remaining / 86400000)
  const hours = Math.floor(remaining % 86400000 / 3600000)
  const minutes = Math.floor(remaining % 3600000 / 60000)
  const seconds = Math.floor(remaining % 60000 / 1000)
  return <div className={`new-year-screen ${celebrated ? 'is-celebration' : ''}`}>
    <div className="celebration-city" aria-hidden="true"><span className="city-moon">☾</span><div className="city-silhouette"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><span className="city-lantern lantern-one">✧</span><span className="city-lantern lantern-two">✧</span><span className="city-lantern lantern-three">✧</span>{celebrated && <div className="firework firework-one">✧ ✦ ✧</div>}{celebrated && <div className="firework firework-two">✦ ✧ ✦</div>}</div>
    <ChapterIntro eyebrow="CHAPTER FIVE · A NEW BEGINNING" title={celebrated ? <>Happy New<br /><em>Year 2027.</em></> : <>Hello, <em>2027.</em></>} description={celebrated ? `${loveStory.storyCopy.newYearTogether} ${loveStory.storyCopy.newYearHope}` : loveStory.storyCopy.newYearIntro} />
    {!celebrated && <div className="countdown-wrap"><span className="countdown-label">{countdown !== null ? 'A LITTLE CELEBRATION IN' : beforeNewYear ? 'TIME UNTIL THE NEW YEAR · IST' : 'READY WHEN YOU ARE'}</span><div className="countdown-digits">{countdown !== null ? <><TimeBlock value={String(countdown).padStart(2, '0')} label="SECONDS" /></> : beforeNewYear ? <><TimeBlock value={String(days).padStart(2, '0')} label="DAYS" /><b>:</b><TimeBlock value={String(hours).padStart(2, '0')} label="HOURS" /><b>:</b><TimeBlock value={String(minutes).padStart(2, '0')} label="MINUTES" /><b>:</b><TimeBlock value={String(seconds).padStart(2, '0')} label="SECONDS" /></> : <TimeBlock value="2027" label="IS HERE" />}</div><button className="button-primary countdown-button" type="button" onClick={onStart} disabled={countdown !== null}>{countdown !== null ? 'The moment is almost here…' : beforeNewYear ? 'Skip to a little celebration' : 'Start our 10-second countdown'} <span>✧</span></button><p className="countdown-note">{beforeNewYear ? 'The live countdown is for midnight in India. Whenever you are ready, you can celebrate right here.' : 'No waiting around. Make this moment yours whenever you like.'}</p></div>}
    {celebrated && <div className="new-year-message"><p>{loveStory.storyCopy.newYearTogether}</p><p>{loveStory.storyCopy.newYearHope}</p><span>✦　♡　✦</span></div>}
  </div>
}

function TimeBlock({ value, label }: { value: string, label: string }) { return <div className="time-block"><strong>{value}</strong><span>{label}</span></div> }

function LoveLetter({ onSurprise, onReplay, surprise }: { onSurprise: () => void, onReplay: () => void, surprise: boolean }) {
  const letterOpen = useStoryStore((state) => state.letterOpen)
  const setLetterOpen = useStoryStore((state) => state.setLetterOpen)
  const paragraphs = loveStory.finalLetter.split('\n\n')
  return <div className="letter-screen">
    <ChapterIntro eyebrow="CHAPTER SIX · JUST BETWEEN US" title={<>A little note<br /><em>from my heart.</em></>} description={letterOpen ? loveStory.storyCopy.letterIntroOpen : loveStory.storyCopy.letterIntroClosed} />
    {!letterOpen ? <div className="envelope-scene"><div className="envelope-glow" /><button className="envelope" type="button" onClick={() => setLetterOpen(true)} aria-label="Open the letter"><span className="envelope-back" /><span className="letter-peek">A little note<br />for you ♡</span><span className="envelope-flap" /><span className="envelope-seal">♡</span></button><button className="text-button open-letter-button" type="button" onClick={() => setLetterOpen(true)}>Open your letter <ArrowRight size={14} /></button></div> : <motion.div className="letter-paper" initial={{ opacity: 0, y: 14, rotate: 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.65 }}><div className="paper-decoration">✧ <span>FOR YOU, WITH LOVE</span> ✧</div><div className="letter-copy">{paragraphs.map((paragraph, index) => <motion.p key={`${index}-${paragraph.slice(0, 10)}`} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + index * 0.16, duration: 0.45 }}>{paragraph}</motion.p>)}</div><p className="signature">With love,<br /><em>{loveStory.myName}</em><span>♡</span></p></motion.div>}
    {letterOpen && <div className="letter-actions"><button className="button-secondary" type="button" onClick={onReplay}><ArrowLeft size={14} /> Replay our story</button><button className="button-primary" type="button" onClick={onSurprise}><Sparkles size={15} /> One more surprise</button></div>}
    <AnimatePresence>{surprise && <motion.div className="surprise-reveal" initial={{ opacity: 0, scale: 0.94, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }}><span className="surprise-heart">♡</span><p>{loveStory.storyCopy.finalSurprise}</p><span className="surprise-spark">✧　✦　✧</span></motion.div>}</AnimatePresence>
  </div>
}

function fireConfetti(heart = false) {
  const colors = heart ? ['#ff7eb6', '#ffd88a', '#c8a2ff', '#fff8f0'] : ['#ffd88a', '#ff7eb6', '#c8a2ff']
  const heartShape = heart ? confetti.shapeFromText({ text: '♥', scalar: 1.2, color: '#ff7eb6' }) : undefined
  void confetti({ particleCount: heart ? 130 : 85, spread: heart ? 115 : 78, startVelocity: heart ? 32 : 24, gravity: 0.8, scalar: 0.9, ticks: 180, colors, shapes: heartShape ? [heartShape] : undefined, origin: { y: 0.62 } })
}

export default App
