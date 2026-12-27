import type { YoutubeResearch } from '@/api/models/youtube-research'
import type { YoutubeTopic, YoutubeTopicVideo, YoutubeTopics } from '@/api/models/youtube-research-topics'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'

export function makeTopicVideo(id: string, overrides: Partial<YoutubeTopicVideo> = {}): YoutubeTopicVideo {
  return {
    id,
    topicId: 'notas',
    secondaryTopicIds: [],
    source: 'record',
    title: `Vídeo ${id}`,
    channelName: `Canal ${id}`,
    channelId: `channel-${id}`,
    language: 'pt',
    views: 5000,
    subscribers: 2000,
    publishedAt: '2026-05-10',
    isDateApproximate: false,
    durationSeconds: 600,
    viewsPerDay: 25,
    timesChannelMedian: 4.2,
    viewsPerSubscriber: 0.8,
    likesPerThousandViews: 31.5,
    commentsPerThousandViews: 2.4,
    type: 'tutorial',
    hook: 'uma pergunta',
    about: 'como tomar notas na reunião',
    aboutSource: 'summary',
    verdict: 'performed',
    ...overrides,
  }
}

export function makeSearchResultVideo(id: string, overrides: Partial<YoutubeTopicVideo> = {}): YoutubeTopicVideo {
  return makeTopicVideo(id, {
    source: 'search_result',
    channelId: null,
    language: 'en',
    views: null,
    subscribers: null,
    publishedAt: null,
    durationSeconds: null,
    viewsPerDay: null,
    timesChannelMedian: null,
    viewsPerSubscriber: null,
    likesPerThousandViews: null,
    commentsPerThousandViews: null,
    type: null,
    hook: null,
    about: null,
    aboutSource: null,
    verdict: 'no_baseline',
    ...overrides,
  })
}

export function makeTopic(id: string, videos: YoutubeTopicVideo[], overrides: Partial<YoutubeTopic> = {}): YoutubeTopic {
  const listedVideos = videos.filter((video) => video.topicId === id)
  const countVerdict = (verdict: YoutubeTopicVideo['verdict']) =>
    listedVideos.filter((video) => video.verdict === verdict).length
  const buildLanguage = (language: 'pt' | 'en') => ({
    language,
    videos: listedVideos.filter((video) => video.language === language).length,
    medianViews: null,
    medianViewsPerDay: null,
    medianViewsPerDaySample: 0,
  })

  return {
    id,
    name: `Tema ${id}`,
    scope: `recorte de ${id}`,
    reading: null,
    videos: listedVideos.length,
    channels: new Set(listedVideos.map((video) => video.channelName)).size,
    languages: [buildLanguage('pt'), buildLanguage('en')],
    medianTimesChannel: null,
    timesChannelSample: 0,
    verdicts: {
      performed: countVerdict('performed'),
      middle: countVerdict('middle'),
      underperformed: countVerdict('underperformed'),
      too_early: countVerdict('too_early'),
      no_date: countVerdict('no_date'),
      no_baseline: countVerdict('no_baseline'),
    },
    ...overrides,
  }
}

const NOTES_VIDEOS = [
  makeTopicVideo('notes-best', { title: 'Notas sem esforço', secondaryTopicIds: ['consent'], timesChannelMedian: 9 }),
  makeTopicVideo('notes-weak', {
    title: 'Notes that flopped',
    language: 'en',
    views: 900,
    viewsPerDay: 90,
    publishedAt: '2026-10-01',
    timesChannelMedian: 0.5,
    viewsPerSubscriber: 0.03,
    verdict: 'underperformed',
  }),
  makeSearchResultVideo('notes-search', { title: 'Só na busca' }),
  makeTopicVideo('notes-old', {
    title: 'Data aproximada',
    views: 80000,
    publishedAt: '2025-10-01',
    isDateApproximate: true,
    viewsPerDay: null,
    timesChannelMedian: 1.5,
    aboutSource: 'description',
    about: 'agenda da reunião',
    verdict: 'middle',
  }),
]

const CONSENT_VIDEOS = Array.from({ length: 30 }, (_, position) =>
  makeTopicVideo(`consent-${position + 1}`, {
    topicId: 'consent',
    title: `Aviso de gravação ${position + 1}`,
    language: 'en',
    views: 30000 - position,
    timesChannelMedian: null,
    viewsPerSubscriber: null,
    subscribers: null,
    verdict: 'too_early',
  }),
)

const VIDEOS = [...NOTES_VIDEOS, ...CONSENT_VIDEOS]

export const TOPICS: YoutubeTopics = {
  topics: [
    makeTopic('notas', VIDEOS, {
      name: 'Notas de reunião',
      reading: { text: 'Os que mostram a tela renderam mais.', certainty: 'medium', videoIds: ['notes-best', 'notes-weak'] },
      languages: [
        { language: 'pt', videos: 3, medianViews: 4200, medianViewsPerDay: 25, medianViewsPerDaySample: 1 },
        { language: 'en', videos: 1, medianViews: null, medianViewsPerDay: null, medianViewsPerDaySample: 0 },
      ],
      medianTimesChannel: 2.5,
      timesChannelSample: 7,
    }),
    makeTopic('consent', VIDEOS, { name: 'Aviso de gravação' }),
    makeTopic('vazio', VIDEOS, { name: 'Tema sem vídeo' }),
  ],
  videos: VIDEOS,
  offTopicVideos: 12,
  officialVideos: 4,
}

export const TOPICS_RESEARCH: YoutubeResearch = { ...STUDY_RESEARCH, topics: TOPICS }
