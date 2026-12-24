import { expect, type APIRequestContext } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import type {
  YoutubeCompetitor,
  YoutubeOfficialVideo,
  YoutubeResearch,
  YoutubeStatement,
} from '../../src/api/models/youtube-research'

const HTTP_CREATED = 201
const COLLECTED_AT = '2026-12-20'
const PUBLISHED_AT = '2026-09-15'
const EVERYDAY_VIDEO_COUNT = 6
const THIRD_PARTY_VIDEO_ID = 'terceiro-1'
const CREATOR_CHANNEL_ID = 'canal-planilha'
const CREATOR_NAME = 'Canal Planilha Aberta'
const THIRD_PARTY_TITLE = 'Como organizar a ata da reunião semanal'

function buildOfficialVideo(overrides: Pick<YoutubeOfficialVideo, 'id' | 'title' | 'views'>): YoutubeOfficialVideo {
  return {
    durationSeconds: 300,
    publishedAt: PUBLISHED_AT,
    timesChannelMedian: 1.1,
    isOutlier: false,
    likesPerThousandViews: 12,
    ...overrides,
  }
}

const reuniclara: YoutubeCompetitor = {
  name: 'Reuniclara',
  channelUrl: 'https://www.youtube.com/channel/reuniclara-inventada',
  subscribers: 4321,
  videosListed: 1,
  videosReported: 40,
  videosLast30Days: 1,
  videosLast90Days: 1,
  videosLast365Days: 1,
  medianViews: 2750,
  maxViews: 98765,
  medianDurationSeconds: 300,
  mentions: { videos: 1, portuguese: 1, positive: 1, negative: 0, mixed: 0, neutral: 0, withCriticism: 0 },
  notes: [],
  videos: [
    { ...buildOfficialVideo({ id: 'reuniclara-1', title: 'Lançamento do resumo automático', views: 98765 }), isOutlier: true },
  ],
}

const atalog: YoutubeCompetitor = {
  name: 'Atalog',
  channelUrl: 'https://www.youtube.com/channel/atalog-inventada',
  subscribers: 8642,
  videosListed: EVERYDAY_VIDEO_COUNT,
  videosReported: EVERYDAY_VIDEO_COUNT,
  videosLast30Days: 2,
  videosLast90Days: 3,
  videosLast365Days: EVERYDAY_VIDEO_COUNT,
  medianViews: 3500,
  maxViews: 6000,
  medianDurationSeconds: 300,
  mentions: { videos: 0, portuguese: 0, positive: 0, negative: 0, mixed: 0, neutral: 0, withCriticism: 0 },
  notes: [],
  videos: Array.from({ length: EVERYDAY_VIDEO_COUNT }, (_, position) =>
    buildOfficialVideo({
      id: `atalog-${position + 1}`,
      title: `Aula de atas número ${position + 1}`,
      views: (EVERYDAY_VIDEO_COUNT - position) * 1000,
    }),
  ),
}

const statements: YoutubeStatement[] = ['O plano gratuito atende equipes pequenas.', 'A transcrição erra em áudio ruim.'].map(
  (text, position) => ({
    videoId: THIRD_PARTY_VIDEO_ID,
    brand: reuniclara.name,
    kind: position === 0 ? 'praise' : 'criticism',
    topic: position === 0 ? 'plano gratuito' : 'transcrição',
    language: 'pt',
    text,
    quote: null,
  }),
)

export const YOUTUBE_RESEARCH: YoutubeResearch = {
  collectedAt: COLLECTED_AT,
  sample: {
    searches: 17,
    suggestionQueries: 3,
    videosRead: 210,
    videosOnTopic: 188,
    videosWithTranscript: 54,
    officialVideos: 7,
    commentsAnalyzed: 1357,
    commentedVideos: 9,
    creatorsEvaluated: 1,
  },
  lead: [],
  conclusions: [{ title: 'Há espaço para tutoriais de ata', body: [{ text: 'Poucos vídeos ensinam o passo a passo.', url: null }] }],
  recommendation: {
    title: 'Começar pela ata semanal',
    body: [{ text: 'Publicar um tutorial curto por semana.', url: null }],
  },
  notes: {
    officialChannels: [],
    outliers: [],
    everyday: [],
    creators: [],
    sponsorship: [],
    outreach: [],
    videoTypes: [],
    smallChannels: [],
    themes: [],
    suggestions: [],
    searches: [],
    mentions: [],
    allBrands: [],
    questions: [],
    plan: [],
    production: [],
    creatorSteps: [],
    limits: [],
    method: [],
  },
  competitors: [reuniclara, atalog],
  videos: [
    {
      id: THIRD_PARTY_VIDEO_ID,
      title: THIRD_PARTY_TITLE,
      channelId: CREATOR_CHANNEL_ID,
      channelName: CREATOR_NAME,
      views: 15300,
      publishedAt: PUBLISHED_AT,
      language: 'pt',
      type: 'tutorial',
      mainBrand: reuniclara.name,
      commercialSignal: 'none',
      commercialExcerpt: null,
      timesChannelMedian: 2.4,
      basis: 'transcript',
      summary: 'Mostra como montar a ata.',
      brands: [{ name: reuniclara.name, tone: 'positive', verdict: 'Indica para equipes pequenas.' }],
    },
  ],
  creators: [
    {
      channelId: CREATOR_CHANNEL_ID,
      name: CREATOR_NAME,
      url: 'https://www.youtube.com/channel/canal-planilha-inventado',
      language: 'pt',
      country: 'BR',
      subscribers: 12500,
      typicalViews: 1800,
      videosOnTopic: 3,
      viewsOnTopic: 20400,
      lastVideoAt: PUBLISHED_AT,
      type: 'productivity',
      niche: 'organização de equipes',
      fit: 3,
      reason: 'Ensina quem conduz reuniões.',
      evidenceUrl: null,
      commercialNotes: null,
    },
  ],
  outreach: [
    {
      order: 1,
      stage: 'brazil',
      channelId: CREATOR_CHANNEL_ID,
      proofVideoId: THIRD_PARTY_VIDEO_ID,
      proofLabel: 'Tutorial de ata',
      reason: [{ text: 'Fala com o público certo.', url: null }],
      caution: [{ text: 'Publica pouco.', url: null }],
    },
  ],
  videoTypes: [
    {
      type: 'tutorial',
      language: 'pt',
      videos: 31,
      medianViews: 940,
      recentVideos: 11,
      recentMedianViews: 760,
      recentTimesChannelMedian: 1.3,
      recentTimesSample: 8,
    },
  ],
  searches: [
    {
      term: 'como fazer ata de reunião',
      language: 'pt',
      filter: null,
      results: [
        {
          position: 1,
          videoId: THIRD_PARTY_VIDEO_ID,
          title: THIRD_PARTY_TITLE,
          channelName: CREATOR_NAME,
          views: 15300,
          occupant: 'creator',
          officialBrand: null,
        },
      ],
    },
  ],
  suggestions: [{ term: 'ata de reunião', language: 'pt', items: ['ata de reunião modelo'] }],
  statements,
  comments: [
    {
      videoId: THIRD_PARTY_VIDEO_ID,
      videoTitle: THIRD_PARTY_TITLE,
      brand: reuniclara.name,
      kind: 'question',
      topic: 'celular',
      language: 'pt',
      summary: 'pergunta se funciona no celular',
      quote: null,
      likes: 4,
    },
  ],
  gaps: [
    {
      order: 1,
      title: 'Ata de reunião pelo celular',
      audience: 'quem coordena equipe na rua',
      searchTerm: null,
      isBet: true,
      evidence: [{ text: 'Só há um comentário pedindo.', url: null }],
    },
  ],
}

export async function saveYoutubeResearchViaApi(request: APIRequestContext, projectId: string): Promise<void> {
  const response = await request.put(`${API_URL}/projects/${projectId}/youtube-research`, { data: YOUTUBE_RESEARCH })
  expect(response.status()).toBe(HTTP_CREATED)
}
