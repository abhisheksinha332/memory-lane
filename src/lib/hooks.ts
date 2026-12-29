import { useCallback } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useStoryStore } from '../store/useStoryStore'
import { playChime, vibrate } from './effects'

export function useMotionOff() {
  const systemReduced = useReducedMotion()
  const userReduced = useStoryStore((state) => state.reduceMotion)
  return Boolean(systemReduced) || userReduced
}

/** Gentle tap feedback: a soft chime (if sound is on) plus a tiny haptic tick on supported phones. */
export function useFeedback() {
  const soundOn = useStoryStore((state) => state.soundOn)
  const volume = useStoryStore((state) => state.volume)
  return useCallback((pitch?: number) => {
    vibrate()
    if (soundOn) playChime(volume, pitch)
  }, [soundOn, volume])
}
