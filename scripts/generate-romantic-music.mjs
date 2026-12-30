import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Original, loopable instrumental synthesized locally. Run with Node.js.
const rate = 24000
const beat = 60 / 60
const frames = 16 * 4 * rate
const left = new Float32Array(frames)
const right = new Float32Array(frames)
const tau = 2 * Math.PI
const frequency = (midi) => 440 * 2 ** ((midi - 69) / 12)

function addSample(index, sample, pan) {
  const i = index % frames
  left[i] += sample * Math.sqrt((1 - pan) / 2)
  right[i] += sample * Math.sqrt((1 + pan) / 2)
}

function piano(midi, at, strength, pan) {
  const f = frequency(midi)
  const start = Math.round(at * beat * rate)
  const length = Math.round(5.2 * rate)
  const partials = [1, 0.22, 0.065, 0.018]
  for (let n = 0; n < length; n++) {
    const t = n / rate
    const attack = 1 - Math.exp(-t * 36)
    let value = 0
    for (let h = 0; h < partials.length; h++) {
      const k = h + 1
      const decay = Math.exp(-t * (0.86 + h * 0.75) * (f / 440) ** 0.22)
      const phase = tau * f * k * (1 + 0.00012 * h * h) * t
      value += partials[h] * decay * (Math.sin(phase) + 0.22 * Math.sin(phase * 1.0017))
    }
    addSample(start + n, value * attack * strength * Math.min(1, (length - n) / 4800), pan)
  }
}

function pad(midi, at, strength, pan) {
  const f = frequency(midi)
  const start = Math.round(at * beat * rate)
  const length = Math.round(4.6 * beat * rate)
  for (let n = 0; n < length; n++) {
    const t = n / rate
    const envelope = Math.min(1, t / 1.3, (length - n) / (rate * 1.6))
    const phase = tau * f * t
    const value = Math.sin(phase * 0.9989) + 0.55 * Math.sin(phase * 1.0011)
      + 0.07 * Math.sin(phase * 2) + 0.015 * Math.sin(phase * 3)
    addSample(start + n, value * envelope * strength, pan)
  }
}

// Each voicing is written for this piece, with a separate bass and upper notes.
const chords = [
  [38, 57, 61, 64, 66], [37, 57, 61, 64, 69],
  [35, 57, 59, 62, 66], [31, 55, 59, 62, 66],
  [40, 55, 59, 62, 66], [42, 57, 62, 64, 66],
  [31, 55, 59, 62, 69], [33, 55, 59, 62, 64],
  [38, 57, 61, 64, 66], [42, 57, 62, 66, 69],
  [35, 57, 59, 62, 66], [31, 55, 59, 62, 66],
  [40, 55, 59, 62, 66], [31, 55, 59, 62, 69],
  [33, 55, 59, 61, 64], [38, 57, 61, 64, 66],
]
const melody = [
  [[0.5, 69], [1.75, 66], [3, 64]], [[0.5, 61], [2, 64], [3.25, 66]],
  [[0.25, 66], [1.5, 69], [2.75, 71]], [[0.5, 69], [2, 66], [3.25, 62]],
  [[0.5, 64], [1.75, 67], [3, 66]], [[0.25, 64], [1.5, 62], [2.75, 66]],
  [[0.5, 67], [2, 69], [3.25, 66]], [[0.5, 64], [2, 61]],
  [[0.25, 69], [1.5, 73], [2.75, 71]], [[0.5, 69], [2, 66], [3.25, 64]],
  [[0.25, 66], [1.5, 69], [2.75, 71]], [[0.5, 74], [2, 71], [3.25, 69]],
  [[0.5, 67], [1.75, 66], [3, 64]], [[0.25, 62], [1.5, 66], [2.75, 69]],
  [[0.5, 67], [2, 64], [3.25, 61]], [[0.5, 62], [2, 66]],
]
for (let bar = 0; bar < chords.length; bar++) {
  const chord = chords[bar]
  const base = bar * 4
  piano(chord[0], base, 0.085, -0.12)
  for (let j = 1; j < 5; j++) {
    pad(chord[j], base, 0.006, (j - 2.5) * 0.35)
  }
  const arpeggio = bar % 2 ? [1, 3] : [2, 4]
  arpeggio.forEach((j, k) => piano(chord[j], base + k * 1.8 + 0.12, 0.027, (j - 2.5) * 0.23))
  melody[bar].filter((_, j) => j !== 1 || bar % 2 === 0).forEach(([offset, note], j) => {
    const softenedNote = note >= 73 ? note - 12 : note
    piano(softenedNote, base + offset, 0.074 - j * 0.006, 0.13)
  })
}

// Circular stereo reflections keep the reverberation continuous at the loop point.
const dryLeft = left.slice()
const dryRight = right.slice()
for (let pass = 0; pass < 2; pass++) {
  let l = 0, r = 0
  for (let i = 0; i < frames; i++) {
    l += 0.12 * (dryLeft[i] - l); r += 0.12 * (dryRight[i] - r)
    dryLeft[i] = l; dryRight[i] = r
  }
}
for (const [seconds, gain, cross] of [[0.053, 0.16, true], [0.089, 0.15, false], [0.137, 0.14, true], [0.191, 0.12, false], [0.257, 0.11, true], [0.331, 0.1, false], [0.419, 0.09, true], [0.557, 0.07, false], [0.733, 0.05, true], [0.941, 0.035, false], [1.19, 0.02, true]]) {
  const delay = Math.round(seconds * rate)
  for (let i = 0; i < frames; i++) {
    const previous = (i - delay + frames) % frames
    left[i] += (cross ? dryRight[previous] : dryLeft[previous]) * gain
    right[i] += (cross ? dryLeft[previous] : dryRight[previous]) * gain
  }
}
let peak = 0
for (let i = 0; i < frames; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
const scale = 0.48 / peak
const wav = Buffer.alloc(44 + frames * 4)
wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8)
wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22)
wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 4, 28)
wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36)
wav.writeUInt32LE(frames * 4, 40)
for (let i = 0; i < frames; i++) {
  wav.writeInt16LE(Math.round(left[i] * scale * 32767), 44 + i * 4)
  wav.writeInt16LE(Math.round(right[i] * scale * 32767), 46 + i * 4)
}
const directory = new URL('../public/audio/', import.meta.url)
mkdirSync(directory, { recursive: true })
writeFileSync(new URL('quiet-moments.wav', directory), wav)
console.log(`Created ${fileURLToPath(new URL('quiet-moments.wav', directory))}`)
