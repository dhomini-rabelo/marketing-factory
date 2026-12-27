import type { APIRequestContext } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveCompetitorsViaApi,
} from '@e2e/helpers/project-api'
import {
  INSTAGRAM_COMPARISONS_DEMO_BRANDS,
  saveInstagramComparisonsDemo,
} from '../../../../http/scripts/seed-demo-instagram-comparisons'

export async function createInstagramComparisonsDemoProjectViaApi(
  request: APIRequestContext,
): Promise<{ id: string }> {
  const project = await createProjectViaApi(request)
  await saveCompetitorsViaApi(
    request,
    project.id,
    INSTAGRAM_COMPARISONS_DEMO_BRANDS.map((name, index) => ({ name, role: index === 0 ? 'main' : 'secondary' })),
  )
  await approveCompetitorsViaApi(request, project.id)
  await saveInstagramComparisonsDemo(API_URL, project.id)
  return project
}
