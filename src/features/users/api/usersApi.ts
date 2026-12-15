import { USER_ROLES } from '../types'
import type { User } from '../types'

function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'surname' in value &&
    typeof value.surname === 'string' &&
    'email' in value &&
    typeof value.email === 'string' &&
    'birthdate' in value &&
    typeof value.birthdate === 'string' &&
    'role' in value &&
    USER_ROLES.some((role) => role === value.role)
  )
}

export async function fetchUsers(): Promise<readonly User[]> {
  const response = await fetch('/users')
  if (!response.ok) throw new Error(`GET /users failed with ${response.status}`)

  const body: unknown = await response.json()
  if (!Array.isArray(body) || !body.every(isUser)) {
    throw new Error('GET /users returned an unexpected response')
  }
  return body
}

export async function updateUser(user: User): Promise<User> {
  const response = await fetch(`/users/${user.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  })
  if (!response.ok) throw new Error(`PUT /users/${user.id} failed with ${response.status}`)

  const body: unknown = await response.json()
  if (!isUser(body)) throw new Error(`PUT /users/${user.id} returned an unexpected response`)
  return body
}

export async function fetchUser(id: number): Promise<User | null> {
  const response = await fetch(`/users/${id}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`GET /users/${id} failed with ${response.status}`)

  const body: unknown = await response.json()
  if (!isUser(body)) throw new Error(`GET /users/${id} returned an unexpected response`)
  return body
}
