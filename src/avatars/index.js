import adventure from './adventure'
import magic from './magic'

export const AVATAR_SETS = [
  { id: 'adventure', label: '🚀 Adventure', avatars: adventure },
  { id: 'magic', label: '🦄 Magic', avatars: magic },
]

export const ALL_AVATARS = AVATAR_SETS.flatMap(set => set.avatars)

const avatarsById = new Map(ALL_AVATARS.map(avatar => [avatar.id, avatar]))

export function getAvatar(id) {
  return avatarsById.get(id) ?? ALL_AVATARS[0]
}

export function getAvatarSetId(avatarId) {
  return AVATAR_SETS.find(set => set.avatars.some(a => a.id === avatarId))?.id ?? AVATAR_SETS[0].id
}

export function randomAvatarId(takenIds = []) {
  const free = ALL_AVATARS.filter(avatar => !takenIds.includes(avatar.id))
  return free[Math.floor(Math.random() * free.length)].id
}
