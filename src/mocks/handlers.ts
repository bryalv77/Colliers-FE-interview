import { delay, http, HttpResponse } from 'msw'
import { MOCK_USERS } from './users'

export const handlers = [
  http.get('/users', async () => {
    await delay(400)
    return HttpResponse.json(MOCK_USERS)
  }),
  http.get('/users/:id', async ({ params }) => {
    await delay(400)
    const rawId = typeof params.id === 'string' ? params.id : ''
    const id = Number(rawId)
    const user =
      rawId !== '' && Number.isInteger(id)
        ? MOCK_USERS.find((item) => item.id === id)
        : undefined

    if (!user) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    }

    return HttpResponse.json(user)
  }),
]
