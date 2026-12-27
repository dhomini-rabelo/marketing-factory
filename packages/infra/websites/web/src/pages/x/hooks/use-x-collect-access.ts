import { CompetitorApproval } from '@/api/models/competitor'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'

export enum XCollectAccess {
  LOADING = 'loading',
  FAILED = 'failed',
  LOCKED = 'locked',
  OPEN = 'open',
}

export function useXCollectAccess(projectId: string) {
  const competitorsRequest = useCompetitorsData(projectId)
  const { data: list, isError, isFetched } = competitorsRequest.state

  function readAccess() {
    if (!list) {
      return isError ? XCollectAccess.FAILED : XCollectAccess.LOADING
    }

    return list.approval === CompetitorApproval.APPROVED
      ? XCollectAccess.OPEN
      : XCollectAccess.LOCKED
  }

  return {
    state: { access: readAccess(), list, isFetched },
    actions: { retry: () => competitorsRequest.actions.refetch() },
  }
}
