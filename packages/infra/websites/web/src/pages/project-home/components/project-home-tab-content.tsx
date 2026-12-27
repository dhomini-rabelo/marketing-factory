import { useMatch } from 'react-router'
import { CompetitorsPage } from '@/pages/competitors/page'
import { AdvancedResearch } from '@/pages/project-home/components/advanced-research/advanced-research'
import { ProjectPage } from '@/pages/project/page'

export function ProjectHomeTabContent() {
  const isOnCompetitors = useMatch('/projects/:projectId/competitors') !== null
  const isOnAdvancedResearch = useMatch('/projects/:projectId/pesquisa-avancada') !== null

  if (isOnAdvancedResearch) {
    return (
      <main className="px-6 pb-12 pt-4">
        <AdvancedResearch />
      </main>
    )
  }

  return isOnCompetitors ? <CompetitorsPage /> : <ProjectPage />
}
