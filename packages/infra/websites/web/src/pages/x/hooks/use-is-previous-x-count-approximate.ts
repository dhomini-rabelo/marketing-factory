import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getXCompetitor } from '@/api/requests/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function useIsPreviousXCountApproximate(competitorName: string): boolean {
  const { projectId, indicators } = useXRound()
  const previousRoundId = indicators?.previousRoundId ?? ''
  const query = useQuery({
    queryKey: QUERY_KEYS.xCompetitor(projectId, previousRoundId, competitorName),
    queryFn: () => getXCompetitor(projectId, previousRoundId, competitorName),
    enabled: previousRoundId !== '',
    retry: false,
  })

  return query.data?.profile.countsApproximate ?? false
}
