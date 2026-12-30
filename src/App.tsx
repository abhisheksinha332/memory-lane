import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Heart, Info, ListOrdered, RotateCcw, Settings2, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { chapterNames, loveStory } from './config/loveStory'
import { useFeedback, useMotionOff } from './lib/hooks'
import { LAST_CHAPTER, STARS_TO_WIN, useStoryStore } from './store/useStoryStore'
import { ChapterList, Overlay, Switch } from './components/ui'
import { Invitation } from './components/chapters/Invitation'
import { Memories, MemorySheet } from './components/chapters/Memories'
import { Garden } from './components/chapters/Garden'
import { StarGame } from './components/chapters/StarGame'
import { LittleThings } from './components/chapters/LittleThings'
import { NewYear } from './components/chapters/NewYear'
import { Letter } from './components/chapters/Letter'
import './App.css'

const NightSky = lazy(() => import('./components/NightSky').then((module) => ({ default: module.NightSky })))

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

function useChapterStatus(): { canContinue: boolean, complete?: boolean, hint: string } {
  const chapter = useStoryStore((state) => state.chapter)
  const viewed = useStoryStore((state) => state.viewedMemories.length)
  const finds = useStoryStore((state) => state.gardenFinds.length)
  const score = useStoryStore((state) => state.score)
  const giftOpen = useStoryStore((state) => state.giftOpen)
  const hearts = useStoryStore((state) => state.openedHearts.length)
  const celebrated = useStoryStore((state) => state.celebrated)
  const letterOpen = useStoryStore((state) => state.letterOpen)

switch (chapter) {
  case 1: {
    const total = loveStory.memories.length
    return {
      canContinue: true,
      hint: viewed === 0
        ? 'Tap a memory to relive it ♥'
        : viewed === total
        ? 'Every beautiful memory revisited ♥'
        : `${viewed} of ${total} memories opened · Continue anytime`
    }
  }

  case 2: {
    const left = loveStory.hiddenMessages.length - finds
    return {
      canContinue: left === 0,
      hint: left === 0
        ? 'You found all my little secrets! ♥'
        : `Discover ${plural(left, 'more little secret')} to continue`
    }
  }

  case 3: {
    const left = STARS_TO_WIN - score
    return {
      canContinue: left <= 0,
      hint: left <= 0
        ? 'You caught all the stars! ✨'
        : `Catch ${plural(left, 'more star')} to continue`
    }
  }

  case 4: {
    const left = loveStory.appreciationMessages.length - hearts

    if (!giftOpen) {
      return {
        canContinue: false,
        hint: 'A little surprise awaits... Open your gift ♥'
      }
    }

    return {
      canContinue: left === 0,
      hint: left === 0
        ? 'So many little reasons to adore you ♥'
        : `Uncover ${plural(left, 'more reason')} I adore you`
    }
  }

  case 5:
    return {
      canContinue: celebrated,
      hint: celebrated
        ? 'Here’s to a beautiful 2027 together! ♥'
        : 'Let’s welcome 2027 together! ✨'
    }

  case 6:
    return {
      canContinue: true,
      complete: letterOpen,
      hint: letterOpen
        ? 'To be continued... with you ♥'
        : 'One last little surprise... Open your letter ♥'
    }

  default:
    return {
      canContinue: true,
      hint: ''
    }
}
}

function App() {
  const chapter = useStoryStore((state) => state.chapter)
  const unlocked = useStoryStore((state) => state.unlocked)
  const soundOn = useStoryStore((state) => state.soundOn)
  const volume = useStoryStore((state) => state.volume)
  const reduceMotion = useStoryStore((state) => state.reduceMotion)
  const setChapter = useStoryStore((state) => state.setChapter)
  const advance = useStoryStore((state) => state.advance)
  const replay = useStoryStore((state) => state.replay)
  const viewMemory = useStoryStore((state) => state.viewMemory)
  const setSound = useStoryStore((state) => state.setSound)
  const setVolume = useStoryStore((state) => state.setVolume)
  const setReduceMotion = useStoryStore((state) => state.setReduceMotion)
  const motionOff = useMotionOff()
  const feedback = useFeedback()
  const status = useChapterStatus()
  const [memory, setMemory] = useState({ index: 0, open: false })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmReplay, setConfirmReplay] = useState(false)
  const [nudge, setNudge] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const started = unlocked > 0

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [chapter])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!soundOn || !started) {
      audio.pause()
      return
    }
    const resume = () => {
      if (audio.paused) void audio.play().catch(() => undefined)
    }
    const resumeWhenVisible = () => { if (!document.hidden) resume() }
    resume()
    // Browsers may require a fresh gesture after blocking or interrupting playback.
    document.addEventListener('pointerdown', resume)
    document.addEventListener('keydown', resume)
    document.addEventListener('visibilitychange', resumeWhenVisible)
    return () => {
      document.removeEventListener('pointerdown', resume)
      document.removeEventListener('keydown', resume)
      document.removeEventListener('visibilitychange', resumeWhenVisible)
    }
  }, [soundOn, started])

  const playFromGesture = () => {
    if (audioRef.current) void audioRef.current.play().catch(() => undefined)
  }
  const changeSound = (enabled: boolean) => {
    if (enabled && started) playFromGesture()
    setSound(enabled)
  }

  const goTo = (index: number) => { setChapter(index); setDrawerOpen(false) }
  const goNext = () => {
    if (!status.canContinue) { setNudge((value) => value + 1); return }
    feedback(700)
    advance()
  }
  const goPrevious = () => setChapter(Math.max(0, chapter - 1))
  const openMemory = useCallback((index: number) => { setMemory({ index, open: true }); viewMemory(index) }, [viewMemory])
  const closeMemory = useCallback(() => setMemory((value) => ({ ...value, open: false })), [])
  const doReplay = () => { replay(); setConfirmReplay(false); setSettingsOpen(false); setMemory({ index: 0, open: false }) }

  return (
    <div className={`app ${motionOff ? 'motion-off' : ''}`} style={{ '--rose': loveStory.theme.primaryColor, '--teal': loveStory.theme.secondaryColor } as CSSProperties}>
      <Suspense fallback={<div className="sky-fallback" aria-hidden="true" />}><NightSky showMoon={false} staticMode={motionOff} /></Suspense>
      {loveStory.backgroundMusic && <audio ref={audioRef} src={loveStory.backgroundMusic} loop preload="auto" />}
      <a className="skip-link" href="#story">Skip to story</a>
      <p className="sr-only" aria-live="polite">Chapter {chapter + 1} of {chapterNames.length}: {chapterNames[chapter]}</p>

      <header className="topbar">
        <button className="brand" type="button" onClick={() => goTo(0)} aria-label="Our little forever — go to the start">
          <span className="brand-mark"><Heart size={16} fill="currentColor" /></span>
          <span className="brand-name">our little <em>forever</em></span>
        </button>
        <div className="topbar-actions">
          {started && (
            <button className="chapter-pill" type="button" onClick={() => setDrawerOpen(true)} aria-haspopup="dialog" aria-label={`Chapter ${chapter + 1} of ${chapterNames.length}. Show all chapters`}>
              <span className="pill-count">{chapter + 1}/{chapterNames.length}</span>
              <span className="pill-name">{chapterNames[chapter]}</span>
              <ChevronDown size={16} />
            </button>
          )}
          <button className="icon-button" type="button" onClick={() => changeSound(!soundOn)} aria-label={soundOn ? 'Mute sound' : 'Turn sound on'} aria-pressed={!soundOn}>
            {soundOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button className="icon-button" type="button" onClick={() => setSettingsOpen(true)} aria-label="Settings" aria-haspopup="dialog"><Settings2 size={19} /></button>
        </div>
      </header>

      <div className={`layout ${started ? 'has-sidebar' : ''}`}>
        {started && (
          <aside className="sidebar" aria-label="Story chapters">
            <div className="sidebar-head">
              <span>Your story</span>
              <span>{unlocked + 1}/{chapterNames.length} unlocked</span>
            </div>
            <ChapterList chapter={chapter} unlocked={unlocked} onSelect={goTo} />
          </aside>
        )}

        <main id="story" className="stage" tabIndex={-1}>
          {chapter > 0 && (
            <div className="progress" aria-hidden="true">
              <motion.div className="progress-fill" animate={{ width: `${(chapter / LAST_CHAPTER) * 100}%` }} transition={{ duration: motionOff ? 0 : 0.5, ease: 'easeOut' }} />
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.section
              key={chapter}
              className="chapter"
              initial={motionOff ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={motionOff ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: motionOff ? 0 : 0.3, ease: 'easeOut' }}
            >
              {chapter === 0 && <Invitation started={started} resumeChapter={unlocked} onBegin={() => { if (soundOn) playFromGesture(); feedback(700); advance() }} onResume={() => setChapter(unlocked)} onRevisit={() => setChapter(1)} />}
              {chapter === 1 && <Memories onOpen={openMemory} />}
              {chapter === 2 && <Garden />}
              {chapter === 3 && <StarGame />}
              {chapter === 4 && <LittleThings />}
              {chapter === 5 && <NewYear />}
              {chapter === 6 && <Letter onReplay={() => setConfirmReplay(true)} />}
            </motion.section>
          </AnimatePresence>

          {chapter > 0 && (
            <nav className="action-bar" aria-label="Chapter navigation">
              <button className="btn btn-ghost btn-back" type="button" onClick={goPrevious} aria-label="Previous chapter"><ArrowLeft size={18} /><span>Back</span></button>
              <motion.p
                key={nudge}
                className={`action-hint ${status.complete ?? status.canContinue ? 'is-ready' : ''}`}
                animate={nudge && !motionOff ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
                transition={{ duration: 0.4 }}
                aria-live="polite"
              >
                {status.complete ?? status.canContinue ? <Check size={15} strokeWidth={3} /> : <Info size={15} />}
                <span>{status.hint}</span>
              </motion.p>
              {chapter < LAST_CHAPTER ? (
                <button className={`btn btn-primary btn-next ${status.canContinue ? 'is-ready' : 'is-waiting'}`} type="button" onClick={goNext} aria-disabled={!status.canContinue}>
                  <span>Next<span className="next-name">: {chapterNames[chapter + 1]}</span></span>
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button className="btn btn-ghost btn-next" type="button" onClick={() => setDrawerOpen(true)}><ListOrdered size={18} /> All chapters</button>
              )}
            </nav>
          )}
        </main>
      </div>

      <MemorySheet index={memory.index} open={memory.open} onClose={closeMemory} onNavigate={openMemory} />

      <Overlay open={drawerOpen} onClose={() => setDrawerOpen(false)} labelledBy="drawer-title" className="drawer-sheet" closeLabel="Close chapters">
        <div className="sheet-body">
          <p className="eyebrow">{unlocked + 1}/{chapterNames.length} unlocked</p>
          <h2 id="drawer-title">Your story</h2>
          <ChapterList chapter={chapter} unlocked={unlocked} onSelect={goTo} />
        </div>
      </Overlay>

      <Overlay open={settingsOpen} onClose={() => setSettingsOpen(false)} labelledBy="settings-title" className="settings-sheet" closeLabel="Close settings">
        <div className="sheet-body">
          <h2 id="settings-title">Settings</h2>
          <div className="settings-group">
            <Switch checked={soundOn} onChange={changeSound} label="Sound" description="Background music and soft tap sounds" icon={soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />} />
            <label className={`setting-row volume-row ${soundOn ? '' : 'is-disabled'}`}>
              <span className="setting-copy"><strong>Volume</strong><small>{Math.round(volume * 100)}%</small></span>
              <input type="range" min="0" max="1" step="0.05" value={volume} disabled={!soundOn} onChange={(event) => setVolume(Number(event.target.value))} onPointerUp={() => feedback()} style={{ '--value': `${volume * 100}%` } as CSSProperties} />
            </label>
            <Switch checked={reduceMotion} onChange={setReduceMotion} label="Reduce animations" description="Calmer transitions, easier on slower phones" icon={<Sparkles size={18} />} />
          </div>
          <button className="btn btn-ghost btn-block" type="button" onClick={() => { setSettingsOpen(false); setConfirmReplay(true) }}><RotateCcw size={16} /> Restart the story</button>
          <button className="btn btn-primary btn-block" type="button" onClick={() => setSettingsOpen(false)}>Done</button>
        </div>
      </Overlay>

      <Overlay open={confirmReplay} onClose={() => setConfirmReplay(false)} labelledBy="replay-title" className="confirm-sheet" closeLabel="Cancel">
        <div className="sheet-body">
          <h2 id="replay-title">Start the story over?</h2>
          <p className="sheet-text">This will reset the garden, the stars, the little notes and the letter so you can experience everything again from the beginning.</p>
          <div className="sheet-actions">
            <button className="btn btn-ghost" type="button" onClick={() => setConfirmReplay(false)} data-autofocus>Not now</button>
            <button className="btn btn-primary" type="button" onClick={doReplay}><RotateCcw size={16} /> Yes, start over</button>
          </div>
        </div>
      </Overlay>
    </div>
  )
}

export default App
