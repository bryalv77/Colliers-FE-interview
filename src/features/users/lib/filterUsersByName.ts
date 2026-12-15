import type { User } from '../types'

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
}

export function filterUsersByName(users: readonly User[], query: string): readonly User[] {
  const text = normalize(query)
  return users.filter(({ name, surname }) => normalize(`${name} ${surname}`).includes(text))
}
