import { useMatch } from 'react-router'
import { CompetitorsPage } from '@/pages/competitors/page'
import { ProjectPage } from '@/pages/project/page'

export function ProjectHomeTabContent() {
  const isOnCompetitors = useMatch('/projects/:projectId/competitors') !== null

  return isOnCompetitors ? <CompetitorsPage /> : <ProjectPage />
}
