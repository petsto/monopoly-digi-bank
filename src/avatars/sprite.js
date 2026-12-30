/**
 * Pixel-art avatar format
 * -----------------------
 * {
 *   id:      unique kebab-case string (saved in localStorage - do not rename; its label is `avatar.<id>` in src/i18n/locales),
 *   motion:  'bob' | 'hop' | 'float' | 'sway' | 'zoom' - idle movement of the whole sprite,
 *   palette: { char: '#hex' } - '.' is always transparent,
 *   rows:    32 strings of 32 chars,
 *   alt:     { rowIndex: 'replacement row' } - second animation frame,
 *   lid:     '#hex' - eyelid colour. While blinking it covers the 'E' (eye) and 'H'
 *            (eye highlight) pixels, except the lowest one in each column, which
 *            stays visible in the 'E' colour as the line of the closed eye,
 * }
 */
export const SPRITE_SIZE = 32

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

const isEye = char => char === 'E' || char === 'H'

/** Splits the eye pixels into eyelids and the line left by a closed eye. */
function blinkPaths(rows, { lid, palette }) {
  let lids = ''
  let line = ''
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!isEye(row[x])) continue
      const pixel = `M${x} ${y}h1v1h-1z`
      if (isEye(rows[y + 1]?.[x])) lids += pixel
      else line += pixel
    }
  })
  return [{ fill: lid, d: lids }, { fill: palette.E, d: line }]
}

const cache = new Map()

export function compileSprite(sprite) {
  if (!cache.has(sprite.id)) {
    const altRows = sprite.rows.map((row, i) => sprite.alt?.[i] ?? row)
    cache.set(sprite.id, {
      frames: [sprite.rows, altRows].map(rows => ({
        paths: rowsToPaths(rows, sprite.palette),
        blink: blinkPaths(rows, sprite),
      })),
      motion: sprite.motion,
    })
  }
  return cache.get(sprite.id)
}
