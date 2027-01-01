import { describe, expect, it } from 'vitest'
import { ALL_AVATARS } from '../src/avatars'
import { SPRITE_SIZE } from '../src/avatars/sprite'
import { DEFAULT_LOCALE, LOCALES } from '../src/i18n'

const placeholders = message => (message.match(/\{\w+\}/g) ?? []).sort()
const placeholdersByKey = messages =>
  Object.fromEntries(Object.entries(messages).map(([key, message]) => [key, placeholders(message)]))

describe('translations', () => {
  it.each(LOCALES)('$id has the same keys and placeholders as English', ({ messages }) => {
    expect(placeholdersByKey(messages)).toEqual(placeholdersByKey(DEFAULT_LOCALE.messages))
  })
})

describe('avatars', () => {
  it('have unique ids', () => {
    expect(new Set(ALL_AVATARS.map(a => a.id)).size).toBe(ALL_AVATARS.length)
  })

  it.each(ALL_AVATARS)('$id is a valid, named sprite', ({ id, rows, alt = {}, palette }) => {
    const allRows = [...rows, ...Object.values(alt)]
    const unknownChars = [...new Set(allRows.join(''))].filter(char => char !== '.' && !palette[char])

    expect(rows).toHaveLength(SPRITE_SIZE)
    expect(allRows.filter(row => row.length !== SPRITE_SIZE)).toEqual([])
    expect(unknownChars).toEqual([])
    expect(DEFAULT_LOCALE.messages).toHaveProperty([`avatar.${id}`])
  })
})
