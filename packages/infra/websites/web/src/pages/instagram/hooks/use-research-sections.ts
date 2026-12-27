import { useParams } from 'react-router'
import { useInstagramSummaryData } from '@/layout/hooks/api/use-instagram-summary-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import {
  RESEARCH_SECTIONS,
  RESEARCH_SECTIONS_WITH_FINDINGS,
} from '@/pages/instagram/utils/research-sections'

export function useResearchSections() {
  const { projectId = '' } = useParams()
  const { state } = useInstagramCollectionId()
  const summary = useInstagramSummaryData({
    projectId,
    collectionId: state.collectionId,
    enabled: state.collectionId !== '',
  })
  const hasFindings = (summary.state.data?.summary?.findings.length ?? 0) > 0

  return hasFindings ? RESEARCH_SECTIONS_WITH_FINDINGS : RESEARCH_SECTIONS
}
