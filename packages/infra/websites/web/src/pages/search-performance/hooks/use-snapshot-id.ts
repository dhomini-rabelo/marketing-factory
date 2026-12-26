import { useSearchParams } from 'react-router'

const SNAPSHOT_SEARCH_PARAM = 'snapshot'
export const LATEST_SNAPSHOT_ID = 'latest'

export function useSnapshotId() {
  const [searchParams, setSearchParams] = useSearchParams()

  function selectSnapshot(snapshotId: string) {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set(SNAPSHOT_SEARCH_PARAM, snapshotId)
    setSearchParams(nextParams)
  }

  return {
    state: { snapshotId: searchParams.get(SNAPSHOT_SEARCH_PARAM) ?? LATEST_SNAPSHOT_ID },
    actions: { selectSnapshot },
  }
}
