import { expect, type APIRequestContext } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import type { YoutubeCollection, YoutubeCollectionStatus } from '../../src/api/models/youtube-collection'
import type { YoutubeCompetitor, YoutubeOfficialVideo, YoutubeResearch } from '../../src/api/models/youtube-research'
import { STUDY_RESEARCH } from '../../src/pages/youtube/__tests__/utils/chapters-fixture'
import { TOPICS_RESEARCH } from '../../src/pages/youtube/__tests__/utils/topics-fixture'
import { BAKERY_RESEARCH, FATHOM, FORNO_DA_VILA, OTTER, PAO_TRIGAL } from '../../src/pages/youtube/__tests__/utils/youtube-research-fixture'

const HTTP_OK = 200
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
  ...TOPICS_RESEARCH,
  competitors: [COMPETITOR_WITH_VIDEOS, COMPETITOR_WITHOUT_VIDEOS],
}

export const UNCOLLECTED_COMPETITOR: YoutubeCompetitor = {
  ...FORNO_DA_VILA,
  name: 'Moinho Novo',
  channelUrl: 'https://www.youtube.com/@moinho-novo',
  videosListed: null,
  videosLast30Days: null,
  videosLast90Days: null,
  videosLast365Days: null,
}

const BAKERY_COMPETITORS = [PAO_TRIGAL, FORNO_DA_VILA, UNCOLLECTED_COMPETITOR]

export const BAKERY_COMPETITOR_NAMES = BAKERY_COMPETITORS.map((competitor) => competitor.name)

export const BAKERY_YOUTUBE_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  homeMarket: BAKERY_RESEARCH.homeMarket,
  competitors: BAKERY_COMPETITORS,
}

export async function saveYoutubeCollectionViaApi(
  request: APIRequestContext,
  projectId: string,
  status: YoutubeCollectionStatus,
): Promise<void> {
  const collection: Omit<YoutubeCollection, 'projectId' | 'savedAt'> = {
    collectedAt: BAKERY_YOUTUBE_RESEARCH.collectedAt,
    status,
    stopReason: status === 'complete' ? null : 'o teto de transcrições acabou',
    folder: 'data/youtube-research/padaria',
    competitors: BAKERY_COMPETITORS.map(({ name, channelUrl }) => ({ name, channelUrl, videos: 0 })),
    counts: { searches: 12, videos: 40, transcripts: 8, channels: 3, commentedVideos: 2 },
  }
  const response = await request.put(`${API_URL}/projects/${projectId}/youtube-research/collection`, { data: collection })
  expect([HTTP_OK, HTTP_CREATED], await response.text()).toContain(response.status())
}

export async function saveYoutubeResearchViaApi(
  request: APIRequestContext,
  projectId: string,
  research: YoutubeResearch = YOUTUBE_RESEARCH,
): Promise<void> {
  const response = await request.put(`${API_URL}/projects/${projectId}/youtube-research`, { data: research })
  expect(response.status(), await response.text()).toBe(HTTP_CREATED)
}
