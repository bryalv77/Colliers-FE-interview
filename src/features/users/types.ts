export const USER_ROLES = ['Admin', 'Manager', 'Editor', 'Viewer'] as const

export type UserRole = (typeof USER_ROLES)[number]

export interface User {
  readonly id: number
  readonly name: string
  readonly surname: string
  readonly email: string
  readonly birthdate: string
  readonly role: UserRole
}
