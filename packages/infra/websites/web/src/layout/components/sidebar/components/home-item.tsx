import { Link, useMatch } from 'react-router'
import { getNavItemClassName } from '@/layout/components/sidebar/utils/nav-item-class-names'

type HomeItemProps = {
  projectId: string
}

export function HomeItem({ projectId }: HomeItemProps) {
  const isOnProject = useMatch('/projects/:projectId') !== null
  const isOnCompetitors = useMatch('/projects/:projectId/competitors') !== null
  const isOnAdvancedResearch = useMatch('/projects/:projectId/pesquisa-avancada') !== null
  const isActive = isOnProject || isOnCompetitors || isOnAdvancedResearch

  return (
    <Link
      to={`/projects/${projectId}`}
      aria-current={isActive ? 'page' : undefined}
      className={getNavItemClassName(isActive)}
    >
      <span className="grid size-[30px] flex-none place-items-center rounded-full bg-white/14">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M2.5 7.2 8 2.8l5.5 4.4V13a.8.8 0 0 1-.8.8H9.8V10H6.2v3.8H3.3a.8.8 0 0 1-.8-.8z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>Início</span>
    </Link>
  )
}
