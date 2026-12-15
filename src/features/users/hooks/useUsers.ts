import { useAsync } from '../../../shared/hooks/useAsync'
import type { UseAsyncResult } from '../../../shared/hooks/useAsync'
import { fetchUsers } from '../api/usersApi'
import type { User } from '../types'

export function useUsers(): UseAsyncResult<readonly User[]> {
  return useAsync(fetchUsers)
}
