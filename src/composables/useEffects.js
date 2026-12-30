/**
 * Pixel-art particle effects (smoke puffs, flying coins, sparkles, numbers).
 * Everything is drawn on a tiny canvas that CSS scales up, so all shapes
 * share one chunky pixel grid. Points are in viewport (CSS) pixels.
 */
export const PIXEL = 3
export const COIN_FLIGHT_MS = 650

const SMOKE = { light: '#ffffff', mid: '#dfe3ee', outline: '#8d93ab' }
const SOOT = { light: '#8b8798', mid: '#5f5a70', outline: '#2b2233' }

// 3x5 pixel font
const GLYPHS = {
  '+': ['...', '.#.', '###', '.#.', '...'],
  '-': ['...', '...', '###', '...', '...'],
  '.': ['...', '...', '...', '...', '.#.'],
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '###'],
}

let canvas = null
let ctx = null
let particles = []
let frameId = 0
let lastTime = 0

const random = (min, max) => min + Math.random() * (max - min)
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function attachCanvas(element) {
  canvas = element
  ctx = element?.getContext('2d') ?? null
  if (!element) {
    cancelAnimationFrame(frameId)
    frameId = 0
    particles = []
  }
}

function add(...items) {
  if (!ctx || prefersReducedMotion()) return
  particles.push(...items)
  if (!frameId) {
    lastTime = performance.now()
    frameId = requestAnimationFrame(tick)
  }
}

function disc(x, y, radius, color) {
  ctx.fillStyle = color
  const r = Math.round(radius)
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.round(Math.sqrt(r * r + r * 0.6 - dy * dy) || 0)
    ctx.fillRect(Math.round(x) - half, Math.round(y) + dy, half * 2 + 1, 1)
  }
}

const smokeRadius = p => p.radius * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * (p.age / p.life)))

const DRAW = {
  coin(p) {
    const t = p.age / p.life
    const x = p.x + (p.toX - p.x) * t
    const y = p.y + (p.toY - p.y) * t - Math.sin(Math.PI * t) * p.lift
    const half = [3, 2, 1, 2][Math.floor(p.age / 60) % 4]
    const cx = Math.round(x)
    const cy = Math.round(y)
    ctx.fillStyle = '#7a4b00'
    ctx.fillRect(cx - half - 1, cy - 2, half * 2 + 3, 5)
    ctx.fillRect(cx - half, cy - 4, half * 2 + 1, 9)
    ctx.fillStyle = '#ffd23f'
    ctx.fillRect(cx - half, cy - 2, half * 2 + 1, 5)
    ctx.fillRect(cx - Math.max(0, half - 1), cy - 3, Math.max(0, half - 1) * 2 + 1, 7)
    ctx.fillStyle = '#fff3b0'
    ctx.fillRect(cx - Math.max(0, half - 1), cy - 2, 1, 4)
  },
  spark(p) {
    const size = p.age / p.life < 0.5 ? 1 : 0
    const x = Math.round(p.x)
    const y = Math.round(p.y)
    ctx.fillStyle = p.color
    ctx.fillRect(x - size, y, size * 2 + 1, 1)
    ctx.fillRect(x, y - size, 1, size * 2 + 1)
  },
  text(p) {
    const scale = 2
    const width = p.text.length * 4 * scale
    const left = Math.round(Math.max(1, Math.min(canvas.width - width - 1, p.x - width / 2)))
    const top = Math.round(p.y)
    const paint = (color, grow) => {
      ctx.fillStyle = color
      ;[...p.text].forEach((char, i) => GLYPHS[char]?.forEach((row, y) => [...row].forEach((cell, x) => {
        if (cell !== '#') return
        ctx.fillRect(left + (i * 4 + x) * scale - grow, top + y * scale - grow, scale + grow * 2, scale + grow * 2)
      })))
    }
    paint('#2b2233', 1)
    paint(p.color, 0)
  },
}

function tick(now) {
  const elapsed = Math.min(50, now - lastTime)
  lastTime = now

  const width = Math.ceil(window.innerWidth / PIXEL)
  const height = Math.ceil(window.innerHeight / PIXEL)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  ctx.clearRect(0, 0, width, height)

  for (const p of particles) {
    if (p.delay > 0) {
      p.delay -= elapsed
      continue
    }
    p.age += elapsed
    if (p.type !== 'coin') {
      p.x += p.vx * elapsed
      p.y += p.vy * elapsed
      p.vx *= 0.96
      p.vy = p.vy * 0.96 + (p.gravity ?? 0) * elapsed
    }
  }
  particles = particles.filter(p => p.age < p.life)

  // Smoke is painted in layers so neighbouring blobs merge into one cloud.
  const visible = particles.filter(p => p.delay <= 0)
  const smoke = visible.filter(p => p.type === 'smoke')
  smoke.forEach(p => disc(p.x, p.y, smokeRadius(p) + 1, p.tint.outline))
  smoke.forEach(p => disc(p.x, p.y, smokeRadius(p), p.tint.mid))
  smoke.forEach(p => disc(p.x - 1, p.y - 1, smokeRadius(p) - 1.5, p.tint.light))
  for (const type of ['spark', 'coin', 'text']) {
    visible.filter(p => p.type === type).forEach(DRAW[type])
  }

  if (particles.length) {
    frameId = requestAnimationFrame(tick)
  } else {
    ctx.clearRect(0, 0, width, height)
    frameId = 0
  }
}

const particle = (type, point, props) => ({
  type, x: point.x / PIXEL, y: point.y / PIXEL, vx: 0, vy: 0, age: 0, delay: 0, ...props,
})

export function centerOf(element) {
  if (!element) return null
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

export function puff(point, { size = 1, soot = false, delay = 0 } = {}) {
  if (!point) return
  const count = Math.round(9 * size)
  add(...Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + random(-0.3, 0.3)
    const speed = random(0.02, 0.055) * size
    return particle('smoke', point, {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.01,
      gravity: -0.00004,
      radius: random(3.5, 7) * Math.sqrt(size),
      life: random(450, 850) * Math.sqrt(size),
      delay,
      tint: soot ? SOOT : SMOKE,
    })
  }))
}

export function sparkle(point, { colors = ['#ffd23f', '#ffffff', '#ff9f1c'], count = 14, delay = 0 } = {}) {
  if (!point) return
  add(...Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    const speed = random(0.04, 0.11)
    return particle('spark', point, {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.03,
      gravity: 0.0001,
      life: random(400, 800),
      delay,
      color: colors[i % colors.length],
    })
  }))
}

export function flyCoins(from, to, amount) {
  if (!from || !to) return
  const count = Math.max(1, Math.min(10, Math.ceil(amount)))
  const distance = Math.hypot(to.x - from.x, to.y - from.y) / PIXEL
  // Keep the top of the arc on screen when money comes from the bank header.
  const headroom = Math.max(0, Math.min(from.y, to.y) / PIXEL - 6)
  add(...Array.from({ length: count }, (_, i) => particle('coin', from, {
    toX: to.x / PIXEL + random(-4, 4),
    toY: to.y / PIXEL + random(-4, 4),
    lift: Math.min(headroom, Math.min(40, 12 + distance * 0.25) + random(-4, 8)),
    life: COIN_FLIGHT_MS,
    delay: i * 45,
  })))
}

export function floatText(point, text, color, delay = 0) {
  if (!point) return
  add(particle('text', point, { text, color, vy: -0.035, life: 1300, delay }))
}
