import confetti from 'canvas-confetti'

let context: AudioContext | null = null

function getContext() {
  if (typeof window === 'undefined' || !window.AudioContext) return null
  context ??= new window.AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

export function playChime(volume: number, pitch = 660) {
  try {
    const ctx = getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(pitch, now)
    oscillator.frequency.exponentialRampToValueAtTime(pitch * 1.33, now + 0.18)
    gain.gain.setValueAtTime(Math.max(0.001, volume * 0.06), now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.48)
  } catch { /* Sound is optional; interactions keep working without it. */ }
}

export function vibrate(ms = 12) {
  try { navigator.vibrate?.(ms) } catch { /* Haptics are optional. */ }
}

export function fireConfetti(hearts = false) {
  const colors = ['#ff7a85', '#ffc46b', '#5ed3c3', '#fff6ec']
  const heartShape = hearts ? confetti.shapeFromText({ text: '♥', scalar: 1.3, color: '#ff7a85' }) : undefined
  void confetti({
    particleCount: hearts ? 120 : 90,
    spread: hearts ? 110 : 80,
    startVelocity: hearts ? 32 : 26,
    gravity: 0.85,
    scalar: 0.95,
    ticks: 190,
    colors,
    shapes: heartShape ? [heartShape] : undefined,
    origin: { y: 0.6 },
    disableForReducedMotion: true,
  })
}
