import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type StoryState = {
  chapter: number
  unlocked: number
  gardenFinds: number[]
  openedHearts: number[]
  score: number
  letterOpen: boolean
  soundOn: boolean
  volume: number
  setChapter: (chapter: number) => void
  discoverGarden: (id: number) => void
  openHeart: (id: number) => void
  addStar: () => void
  setLetterOpen: (open: boolean) => void
  setSound: (on: boolean) => void
  setVolume: (volume: number) => void
  advance: () => void
  replay: () => void
}

export const useStoryStore = create<StoryState>()(persist((set) => ({
  chapter: 0,
  unlocked: 0,
  gardenFinds: [],
  openedHearts: [],
  score: 0,
  letterOpen: false,
  soundOn: true,
  volume: 0.45,
  setChapter: (chapter) => set((state) => ({ chapter: Math.min(Math.max(chapter, 0), state.unlocked) })),
  discoverGarden: (id) => set((state) => ({ gardenFinds: state.gardenFinds.includes(id) ? state.gardenFinds : [...state.gardenFinds, id] })),
  openHeart: (id) => set((state) => ({ openedHearts: state.openedHearts.includes(id) ? state.openedHearts : [...state.openedHearts, id] })),
  addStar: () => set((state) => ({ score: Math.min(10, state.score + 1) })),
  setLetterOpen: (letterOpen) => set({ letterOpen }),
  setSound: (soundOn) => set({ soundOn }),
  setVolume: (volume) => set({ volume }),
  advance: () => set((state) => ({ chapter: Math.min(6, state.chapter + 1), unlocked: Math.min(6, Math.max(state.unlocked, state.chapter + 1)) })),
  replay: () => set((state) => ({ chapter: 0, unlocked: 0, gardenFinds: [], openedHearts: [], score: 0, letterOpen: false, soundOn: state.soundOn, volume: state.volume })),
}), { name: 'our-little-forever-progress', partialize: ({ chapter, unlocked, gardenFinds, openedHearts, score, letterOpen, soundOn, volume }) => ({ chapter, unlocked, gardenFinds, openedHearts, score, letterOpen, soundOn, volume }) }))
