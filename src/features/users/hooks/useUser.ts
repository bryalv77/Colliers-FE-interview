import { useCallback } from 'react'
import { useAsync } from '../../../shared/hooks/useAsync'
import type { UseAsyncResult } from '../../../shared/hooks/useAsync'
import { fetchUser } from '../api/usersApi'
import type { User } from '../types'

export function useUser(id: number): UseAsyncResult<User | null> {
  return useAsync(useCallback(() => fetchUser(id), [id]))
}
