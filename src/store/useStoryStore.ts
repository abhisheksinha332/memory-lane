import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const LAST_CHAPTER = 6
export const STARS_TO_WIN = 10

type StoryState = {
  chapter: number
  unlocked: number
  viewedMemories: number[]
  gardenFinds: number[]
  giftOpen: boolean
  openedHearts: number[]
  score: number
  celebrated: boolean
  letterOpen: boolean
  soundOn: boolean
  volume: number
  reduceMotion: boolean
  setChapter: (chapter: number) => void
  viewMemory: (id: number) => void
  discoverGarden: (id: number) => void
  setGiftOpen: (open: boolean) => void
  openHeart: (id: number) => void
  addStar: () => void
  setCelebrated: (celebrated: boolean) => void
  setLetterOpen: (open: boolean) => void
  setSound: (on: boolean) => void
  setVolume: (volume: number) => void
  setReduceMotion: (reduce: boolean) => void
  advance: () => void
  replay: () => void
}

const addUnique = (list: number[], id: number) => list.includes(id) ? list : [...list, id]

const initialProgress = {
  chapter: 0,
  unlocked: 0,
  viewedMemories: [] as number[],
  gardenFinds: [] as number[],
  giftOpen: false,
  openedHearts: [] as number[],
  score: 0,
  celebrated: false,
  letterOpen: false,
}

export const useStoryStore = create<StoryState>()(persist((set) => ({
  ...initialProgress,
  soundOn: true,
  volume: 0.45,
  reduceMotion: false,
  setChapter: (chapter) => set((state) => ({ chapter: Math.min(Math.max(chapter, 0), state.unlocked) })),
  viewMemory: (id) => set((state) => ({ viewedMemories: addUnique(state.viewedMemories, id) })),
  discoverGarden: (id) => set((state) => ({ gardenFinds: addUnique(state.gardenFinds, id) })),
  setGiftOpen: (giftOpen) => set({ giftOpen }),
  openHeart: (id) => set((state) => ({ openedHearts: addUnique(state.openedHearts, id) })),
  addStar: () => set((state) => ({ score: Math.min(STARS_TO_WIN, state.score + 1) })),
  setCelebrated: (celebrated) => set({ celebrated }),
  setLetterOpen: (letterOpen) => set({ letterOpen }),
  setSound: (soundOn) => set({ soundOn }),
  setVolume: (volume) => set({ volume }),
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
  advance: () => set((state) => {
    const chapter = Math.min(LAST_CHAPTER, state.chapter + 1)
    return { chapter, unlocked: Math.max(state.unlocked, chapter) }
  }),
  replay: () => set({ ...initialProgress }),
}), {
  name: 'our-little-forever-progress',
  partialize: ({ chapter, unlocked, viewedMemories, gardenFinds, giftOpen, openedHearts, score, celebrated, letterOpen, soundOn, volume, reduceMotion }) =>
    ({ chapter, unlocked, viewedMemories, gardenFinds, giftOpen, openedHearts, score, celebrated, letterOpen, soundOn, volume, reduceMotion }),
}))
