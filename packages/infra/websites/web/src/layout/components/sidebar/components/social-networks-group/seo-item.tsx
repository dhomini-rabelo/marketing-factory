import { NavLink } from 'react-router'
import { getNavItemClassName } from '@/layout/components/sidebar/utils/nav-item-class-names'

type SeoItemProps = {
  projectId: string
}

export function SeoItem({ projectId }: SeoItemProps) {
  return (
    <NavLink
      to={`/projects/${projectId}/channels/seo`}
      className={({ isActive }) => getNavItemClassName(isActive, false)}
    >
      <span>SEO</span>
    </NavLink>
  )
}
