import { delay, http, HttpResponse } from 'msw'
import { MOCK_USERS } from './users'
import type { MockUser } from './users'

let users = MOCK_USERS

export function resetUsers() {
  users = MOCK_USERS
}

const findUser = (id: string) => users.find((user) => String(user.id) === id)

const notFound = () => HttpResponse.json({ message: 'User not found' }, { status: 404 })

export const handlers = [
  http.get('/users', async () => {
    await delay(400)
    return HttpResponse.json(users)
  }),
  http.get<{ id: string }>('/users/:id', async ({ params }) => {
    await delay(400)
    const user = findUser(params.id)
    return user ? HttpResponse.json(user) : notFound()
  }),
  http.put<{ id: string }, MockUser>('/users/:id', async ({ params, request }) => {
    const body = await request.json()
    await delay(400)
    const user = findUser(params.id)
    if (!user) return notFound()

    const updated = { ...body, id: user.id }
    users = users.map((item) => (item.id === user.id ? updated : item))
    return HttpResponse.json(updated)
  }),
]
