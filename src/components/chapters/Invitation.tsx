import { ArrowRight, Clock, Hand, Headphones, RotateCcw } from 'lucide-react'
import { chapterNames, loveStory } from '../../config/loveStory'

export function Invitation({ started, resumeChapter, onBegin, onResume, onRevisit }: { started: boolean, resumeChapter: number, onBegin: () => void, onResume: () => void, onRevisit: () => void }) {
  return (
    <div className="invitation">
      <div className="hero-art" aria-hidden="true">
        <div className="hero-ring ring-one" />
        <div className="hero-ring ring-two" />
        <div className="hero-moon"><i /><i /><i /></div>
        <span className="hero-spark spark-one">✦</span>
        <span className="hero-spark spark-two">♥</span>
        <span className="hero-spark spark-three">✧</span>
        <span className="hero-spark spark-four">✦</span>
      </div>

      <p className="eyebrow">A little universe, just for you</p>
      <h1 className="hero-title">Hey, <em>{loveStory.girlfriendName}.</em></h1>
      <p className="hero-lede">{loveStory.storyCopy.invitationLead.join(' ')}</p>
      <p className="hero-question">{loveStory.storyCopy.invitationPrompt}</p>

      <div className="hero-actions">
        {started ? (
          <>
            <button className="btn btn-primary btn-lg" type="button" onClick={onResume} data-autofocus>
              Continue: {chapterNames[resumeChapter]} <ArrowRight size={18} />
            </button>
            <button className="btn btn-ghost" type="button" onClick={onRevisit}><RotateCcw size={16} /> Revisit from chapter 1</button>
          </>
        ) : (
          <button className="btn btn-primary btn-lg" type="button" onClick={onBegin}>Begin our story <ArrowRight size={18} /></button>
        )}
      </div>

      {/* <ul className="hero-facts" aria-label="About this story">
        <li><Clock size={16} /> 6 short chapters · ~5 min</li>
        <li><Hand size={16} /> Tap, drag &amp; explore</li>
        <li><Headphones size={16} /> Sound is optional</li>
      </ul> */}
    </div>
  )
}
