import { Navigate, useLocation, useParams } from 'react-router'
import type { Channel } from '@/api/models/channel-analysis'
import {
  buildResearchPageTabPath,
  DEFAULT_RESEARCH_PAGE_TAB,
  type ResearchPageTabSlug,
} from '@/layout/utils/research/research-page-tabs'

type ResearchTabRedirectProps = {
  channel: Channel
  slug?: ResearchPageTabSlug
}

export function ResearchTabRedirect({ channel, slug = DEFAULT_RESEARCH_PAGE_TAB }: ResearchTabRedirectProps) {
  const { projectId = '' } = useParams()
  const { search, hash } = useLocation()

  return <Navigate replace to={{ pathname: buildResearchPageTabPath({ projectId, channel, slug }), search, hash }} />
}
