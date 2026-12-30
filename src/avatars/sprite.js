/**
 * Pixel-art avatar format
 * -----------------------
 * {
 *   id:      unique kebab-case string (saved in localStorage - do not rename),
 *   name:    short label shown to players,
 *   motion:  'bob' | 'hop' | 'float' | 'sway' | 'zoom' - idle movement of the whole sprite,
 *   palette: { char: '#hex' } - '.' is always transparent,
 *   rows:    16 strings of 16 chars,
 *   alt:     { rowIndex: 'replacement row' } - second animation frame,
 *   lid:     '#hex' - colour that 'E' (eye) pixels turn into while blinking,
 * }
 */
export const SPRITE_SIZE = 16

/** Turns pixel rows into one SVG path per colour, merging horizontal runs. */
function rowsToPaths(rows, palette) {
  const pathsByColor = {}
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const char = row[x]
      let end = x + 1
      while (end < row.length && row[end] === char) end++
      if (char !== '.') {
        const color = palette[char]
        pathsByColor[color] = `${pathsByColor[color] ?? ''}M${x} ${y}h${end - x}v1h${x - end}z`
      }
      x = end
    }
  })
  return Object.entries(pathsByColor).map(([fill, d]) => ({ fill, d }))
}

function eyesPath(rows) {
  let d = ''
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === 'E') d += `M${x} ${y}h1v1h-1z`
    }
  })
  return d
}

const cache = new Map()

export function compileSprite(sprite) {
  if (!cache.has(sprite.id)) {
    const altRows = sprite.rows.map((row, i) => sprite.alt?.[i] ?? row)
    cache.set(sprite.id, {
      frames: [sprite.rows, altRows].map(rows => ({
        paths: rowsToPaths(rows, sprite.palette),
        eyes: eyesPath(rows),
      })),
      lid: sprite.lid,
      motion: sprite.motion,
    })
  }
  return cache.get(sprite.id)
}
