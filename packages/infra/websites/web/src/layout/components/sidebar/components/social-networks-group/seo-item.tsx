import { NavLink } from 'react-router'
import { ChannelBadge } from '@/layout/components/sidebar/components/social-networks-group/channel-badge'
import { getNavItemClassName } from '@/layout/components/sidebar/utils/nav-item-class-names'
import { useSeoScoreData } from '@/layout/hooks/api/use-seo-score-data'

type SeoItemProps = {
  projectId: string
}

export function SeoItem({ projectId }: SeoItemProps) {
  const seoScoreRequest = useSeoScoreData(projectId)
  const seoScore = seoScoreRequest.state.data

  return (
    <NavLink
      to={`/projects/${projectId}/channels/seo`}
      className={({ isActive }) => getNavItemClassName(isActive, false)}
    >
      {seoScore && <ChannelBadge score={seoScore.score} />}
      <span>SEO</span>
    </NavLink>
  )
}
