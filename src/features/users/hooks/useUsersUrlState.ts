import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { parseUsersUrl, toUsersUrl } from '../lib/usersUrl'
import type { UsersUrlState } from '../lib/usersUrl'

interface UseUsersUrlStateResult {
  readonly state: UsersUrlState
  readonly listHref: string
  readonly getUserHref: (id: number) => string
  readonly editHref: string
  readonly updateUrl: (change: Partial<UsersUrlState>) => void
  readonly navigate: (href: string) => void
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

// Browsers fire popstate for Back and Forward, but not for pushState and replaceState.
function notify() {
  window.dispatchEvent(new PopStateEvent('popstate'))
}

function navigate(href: string) {
  window.history.pushState(null, '', href)
  notify()
}

export function useUsersUrlState(): UseUsersUrlStateResult {
  const search = useSyncExternalStore(subscribe, () => window.location.search)
  const state = useMemo(() => parseUsersUrl(search), [search])
  const getUserHref = useCallback(
    (id: number) => toUsersUrl({ ...state, userId: id, isEditing: false }),
    [state],
  )

  function updateUrl(change: Partial<UsersUrlState>) {
    window.history.replaceState(null, '', toUsersUrl({ ...state, ...change }))
    notify()
  }

  return {
    state,
    listHref: toUsersUrl({ ...state, userId: null }),
    getUserHref,
    editHref: toUsersUrl({ ...state, isEditing: true }),
    updateUrl,
    navigate,
  }
}
