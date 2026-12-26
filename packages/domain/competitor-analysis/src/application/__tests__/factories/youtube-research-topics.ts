import type {
  YoutubeTopic,
  YoutubeTopics,
  YoutubeTopicVideo,
} from '@domain/competitor-analysis/enterprise/entities/youtube-research-topics'

export function makeYoutubeTopicVideo(overrides: Partial<YoutubeTopicVideo> = {}): YoutubeTopicVideo {
  return {
    id: 'video-do-tema',
    topicId: 'tema',
    secondaryTopicIds: [],
    source: 'record',
    title: 'Como gravar uma reunião',
    channelName: 'Canal',
    channelId: 'canal',
    language: 'pt',
    views: 2000,
    subscribers: 1000,
    publishedAt: '2026-06-01',
    isDateApproximate: false,
    durationSeconds: 300,
    viewsPerDay: 9.7,
    timesChannelMedian: 4,
    viewsPerSubscriber: 2,
    likesPerThousandViews: 30,
    commentsPerThousandViews: 2,
    type: 'tutorial',
    hook: 'Mostra o resultado antes do passo a passo.',
    about: 'Ensina a gravar uma reunião.',
    aboutSource: 'summary',
    verdict: 'performed',
    ...overrides,
  }
}

export function makeYoutubeTopic(overrides: Partial<YoutubeTopic> = {}): YoutubeTopic {
  return {
    id: 'tema',
    name: 'Como gravar reunião',
    scope: 'Vídeos que ensinam a gravar uma reunião.',
    reading: { text: 'O passo a passo rendeu.', certainty: 'low', videoIds: ['video-do-tema'] },
    videos: 1,
    channels: 1,
    languages: [
      { language: 'pt', videos: 1, medianViews: null, medianViewsPerDay: null, medianViewsPerDaySample: 1 },
      { language: 'en', videos: 0, medianViews: null, medianViewsPerDay: null, medianViewsPerDaySample: 0 },
    ],
    medianTimesChannel: null,
    timesChannelSample: 1,
    verdicts: { performed: 1, middle: 0, underperformed: 0, too_early: 0, no_date: 0, no_baseline: 0 },
    ...overrides,
  }
}

export function makeYoutubeTopics(overrides: Partial<YoutubeTopics> = {}): YoutubeTopics {
  return {
    topics: [makeYoutubeTopic()],
    videos: [makeYoutubeTopicVideo()],
    offTopicVideos: 0,
    officialVideos: 0,
    ...overrides,
  }
}
