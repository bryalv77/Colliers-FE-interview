export type UserRole = 'Admin' | 'Manager' | 'Editor' | 'Viewer'

export interface MockUser {
  id: number
  name: string
  surname: string
  email: string
  birthdate: string
  role: UserRole
}

const FIRST_NAMES: readonly string[] = [
  'Alice',
  'Bruno',
  'Clara',
  'Daniel',
  'Elena',
  'Felix',
  'Grace',
  'Hugo',
  'Iris',
  'Javier',
  'Klara',
  'Lucas',
  'Maya',
  'Noah',
  'Olivia',
  'Pablo',
  'Quinn',
  'Rosa',
  'Samuel',
  'Tessa',
]

const SURNAMES: readonly string[] = [
  'Alvarez',
  'Bennett',
  'Castillo',
  'Delgado',
  'Evans',
  'Fischer',
  'Garcia',
  'Hayes',
  'Ibarra',
  'Jensen',
  'Keller',
  'Lopez',
  'Morales',
  'Novak',
  'Ortega',
  'Patel',
  'Reyes',
  'Silva',
  'Torres',
  'Vargas',
  'Walker',
  'Young',
  'Zimmerman',
]

const ROLES: readonly UserRole[] = ['Admin', 'Manager', 'Editor', 'Viewer']

function padTwo(value: number): string {
  return String(value).padStart(2, '0')
}

function buildBirthdate(index: number): string {
  const year = 1965 + ((index * 7) % 38)
  const month = 1 + ((index * 5) % 12)
  const day = 1 + ((index * 11) % 28)
  return `${year}-${padTwo(month)}-${padTwo(day)}`
}

export const MOCK_USERS: readonly MockUser[] = Array.from(
  { length: 100 },
  (_, index): MockUser => {
    const name = FIRST_NAMES[index % FIRST_NAMES.length] ?? 'Alex'
    const surname =
      SURNAMES[(index * 3 + Math.floor(index / FIRST_NAMES.length)) % SURNAMES.length] ??
      'Smith'
    const role = ROLES[(index * 5 + 1) % ROLES.length] ?? 'Viewer'

    return {
      id: index + 1,
      name,
      surname,
      email: `${name.toLowerCase()}.${surname.toLowerCase()}@example.com`,
      birthdate: buildBirthdate(index),
      role,
    }
  },
)
