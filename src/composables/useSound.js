import { useLocalStorage } from '@vueuse/core'

/** 8-bit style sound effects, synthesised with Web Audio (no audio files). */
const isMuted = useLocalStorage('monopoly-bank-muted', false)

let context = null
let output = null

function getContext() {
  if (!context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null
    context = new AudioContextClass()
    output = context.createGain()
    output.gain.value = 0.35
    output.connect(context.destination)
  }
  // Mobile browsers keep audio suspended until the first tap.
  if (context.state !== 'running') context.resume().catch(() => {})
  return context
}

function tone(ctx, { freq, to = freq, at = 0, length = 0.1, type = 'square', volume = 0.3 }) {
  const start = ctx.currentTime + at
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(freq, start)
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + length)
  oscillator.connect(gain).connect(output)
  oscillator.start(start)
  oscillator.stop(start + length)
}

function noise(ctx, { at = 0, length = 0.3, from = 1800, to = 200, volume = 0.5 }) {
  const start = ctx.currentTime + at
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  let value = 0
  for (let i = 0; i < samples.length; i++) {
    // Holding each random value for a few samples gives a crunchy retro noise.
    if (i % 6 === 0) value = Math.random() * 2 - 1
    samples[i] = value
  }
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + length)
  source.connect(filter).connect(gain).connect(output)
  source.start(start)
}

const melody = (ctx, notes, step, options = {}) =>
  notes.forEach((freq, i) => tone(ctx, { freq, at: i * step, length: step * 1.6, ...options }))

const SOUNDS = {
  tap: ctx => tone(ctx, { freq: 520, to: 700, length: 0.05, volume: 0.12 }),
  error: ctx => melody(ctx, [196, 147], 0.11, { type: 'sawtooth', volume: 0.2 }),
  join: ctx => {
    noise(ctx, { length: 0.2, volume: 0.35 })
    melody(ctx, [523, 659, 784], 0.07, { volume: 0.2 })
  },
  remove: ctx => tone(ctx, { freq: 440, to: 110, length: 0.2, volume: 0.2 }),
  start: ctx => melody(ctx, [392, 523, 659, 784, 659, 784, 1047], 0.09, { volume: 0.22 }),
  puff: ctx => noise(ctx, { length: 0.35 }),
  whoosh: ctx => {
    noise(ctx, { length: 0.3 })
    tone(ctx, { freq: 260, to: 900, length: 0.45, type: 'triangle', volume: 0.3 })
  },
  coin: ctx => {
    tone(ctx, { freq: 988, length: 0.07, volume: 0.2 })
    tone(ctx, { freq: 1319, at: 0.07, length: 0.35, volume: 0.2 })
  },
  jackpot: ctx => {
    melody(ctx, [784, 988, 1175, 1568, 1175, 1568, 1976], 0.06, { volume: 0.18 })
  },
  bankrupt: ctx => {
    noise(ctx, { length: 0.6, from: 900, to: 80, volume: 0.6 })
    ;[311, 294, 277].forEach((freq, i) =>
      tone(ctx, { freq, at: 0.15 + i * 0.25, length: 0.24, type: 'sawtooth', volume: 0.2 }))
    tone(ctx, { freq: 262, to: 185, at: 0.9, length: 0.7, type: 'sawtooth', volume: 0.2 })
  },
  win: ctx => {
    melody(ctx, [523, 523, 523, 698, 880, 784, 880, 1047], 0.13, { volume: 0.2 })
    melody(ctx, [131, 131, 131, 175, 220, 196, 220, 262], 0.13, { type: 'triangle', volume: 0.35 })
  },
}

function play(name) {
  if (isMuted.value) return
  const ctx = getContext()
  if (ctx) SOUNDS[name](ctx)
}

/** Little two-note "hello" whose pitch is unique to each avatar. */
function chirp(avatarId) {
  if (isMuted.value) return
  const ctx = getContext()
  if (!ctx) return
  const scale = [392, 440, 523, 587, 659, 784, 880]
  const seed = [...avatarId].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  tone(ctx, { freq: scale[seed % 7], length: 0.08, volume: 0.2 })
  tone(ctx, { freq: scale[(seed * 3 + 2) % 7] * 1.5, at: 0.08, length: 0.14, volume: 0.2 })
}

export function useSound() {
  return { isMuted, play, chirp }
}
