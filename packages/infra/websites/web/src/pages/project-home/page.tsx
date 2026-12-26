import { useMatch } from 'react-router'
import { cn } from '@/layout/utils/styles'
import { ProjectHomeTabContent } from '@/pages/project-home/components/project-home-tab-content'
import { ProjectHomeTabs } from '@/pages/project-home/components/project-home-tabs'

export function ProjectHomePage() {
  const isOnAdvancedResearch = useMatch('/projects/:projectId/pesquisa-avancada') !== null

  return (
    <div>
      <div className={cn('grid gap-3 px-9 pt-5', isOnAdvancedResearch && 'px-6')}>
        <p className="text-[13px] text-ink-3">Início</p>
        <ProjectHomeTabs />
      </div>
      <ProjectHomeTabContent />
    </div>
  )
}
