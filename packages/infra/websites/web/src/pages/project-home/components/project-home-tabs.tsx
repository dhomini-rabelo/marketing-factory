import { NavLink, useParams } from 'react-router'
import { cn } from '@/layout/utils/styles'
import { CompetitorsStatusSeal } from '@/pages/project-home/components/competitors-status-seal'

export function ProjectHomeTabs() {
  const { projectId = '' } = useParams()

  function getTabClassName({ isActive }: { isActive: boolean }) {
    return cn(
      'flex items-center gap-2 -mb-px border-b-2 px-3 pb-2.5 pt-1 text-[14px] font-semibold',
      isActive ? 'border-brand text-ink' : 'border-transparent text-ink-3 hover:text-ink-2',
    )
  }

  return (
    <nav aria-label="Abas do projeto" className="flex gap-1.5 border-b border-line">
      <NavLink to={`/projects/${projectId}`} end className={getTabClassName}>
        Dados do projeto
      </NavLink>
      <NavLink to={`/projects/${projectId}/competitors`} className={getTabClassName}>
        Concorrentes
        <CompetitorsStatusSeal projectId={projectId} />
      </NavLink>
      <NavLink to={`/projects/${projectId}/pesquisa-avancada`} className={getTabClassName}>
        Pesquisa avançada
      </NavLink>
    </nav>
  )
}
