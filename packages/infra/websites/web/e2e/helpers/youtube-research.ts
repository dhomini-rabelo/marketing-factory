import { expect, type APIRequestContext } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import type { YoutubeCompetitor, YoutubeOfficialVideo, YoutubeResearch } from '../../src/api/models/youtube-research'
import { STUDY_RESEARCH } from '../../src/pages/youtube/__tests__/utils/chapters-fixture'
import { FATHOM, OTTER } from '../../src/pages/youtube/__tests__/utils/youtube-research-fixture'

const HTTP_CREATED = 201
const EVERYDAY_VIDEO_COUNT = 6

export const EVERYDAY_VIDEOS: YoutubeOfficialVideo[] = Array.from({ length: EVERYDAY_VIDEO_COUNT }, (_, position) => ({
  ...FATHOM.videos[0],
  id: `everyday-${position + 1}`,
  title: `Aula de atas número ${position + 1}`,
  views: (EVERYDAY_VIDEO_COUNT - position) * 1000,
}))

export const COMPETITOR_WITH_VIDEOS: YoutubeCompetitor = { ...FATHOM, videos: EVERYDAY_VIDEOS }

export const COMPETITOR_WITHOUT_VIDEOS = OTTER

export const YOUTUBE_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  competitors: [COMPETITOR_WITH_VIDEOS, COMPETITOR_WITHOUT_VIDEOS],
}

export async function saveYoutubeResearchViaApi(request: APIRequestContext, projectId: string): Promise<void> {
  const response = await request.put(`${API_URL}/projects/${projectId}/youtube-research`, { data: YOUTUBE_RESEARCH })
  expect(response.status(), await response.text()).toBe(HTTP_CREATED)
}
