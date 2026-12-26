import type { YoutubeCompetitor, YoutubeResearch } from '@/api/models/youtube-research'

export const FATHOM: YoutubeCompetitor = {
  name: 'Fathom',
  channelUrl: 'https://www.youtube.com/channel/fathom',
  subscribers: 141,
  videosListed: 22,
  videosReported: 215,
  videosLast30Days: 4,
  videosLast90Days: 8,
  videosLast365Days: 22,
  medianViews: 113.5,
  maxViews: 1500000,
  medianDurationSeconds: 126.5,
  mentions: { videos: 61, portuguese: 6, positive: 29, negative: 0, mixed: 3, neutral: 29, withCriticism: 8 },
  videos: [
    {
      id: 'official-1',
      title: 'Fathom and HubSpot webinar',
      views: 75,
      durationSeconds: 1680,
      publishedAt: '2026-09-24',
      timesChannelMedian: 0.7,
      isOutlier: false,
      likesPerThousandViews: null,
    },
  ],
}

export const OTTER: YoutubeCompetitor = {
  ...FATHOM,
  name: 'Otter.ai',
  channelUrl: 'https://www.youtube.com/channel/otter',
  subscribers: null,
  videosReported: null,
  medianViews: null,
  maxViews: null,
  medianDurationSeconds: null,
  videos: [],
}

export const YOUTUBE_RESEARCH: Omit<YoutubeResearch, 'chapters'> = {
  collectedAt: '2026-12-24',
  homeMarket: { name: 'Brasil', language: 'pt', currency: 'BRL' },
  sample: {
    searches: 71,
    suggestionQueries: 14,
    videosRead: 385,
    videosOnTopic: 376,
    videosWithTranscript: 143,
    officialVideos: 707,
    commentsAnalyzed: 642,
    commentedVideos: 37,
  },
  competitors: [FATHOM, OTTER],
  videos: [
    {
      id: 'third-1',
      title: 'Como gravar o Google Meet',
      channelId: 'channel-1',
      channelName: 'Canal de tutoriais',
      views: 12000,
      publishedAt: '2026-03-10',
      language: 'pt',
      type: 'tutorial',
      mainBrand: 'Fathom',
      commercialSignal: 'affiliate',
      commercialExcerpt: 'link na descrição',
      timesChannelMedian: 3.2,
      basis: 'transcript',
      summary: 'Mostra a gravação passo a passo.',
      brands: [{ name: 'Fathom', tone: 'positive', verdict: 'Recomenda pelo plano grátis.' }],
    },
  ],
  creators: [
    {
      channelId: 'channel-1',
      name: 'Canal de tutoriais',
      url: 'https://www.youtube.com/channel/channel-1',
      language: 'pt',
      country: null,
      subscribers: null,
      typicalViews: null,
      videosOnTopic: 3,
      viewsOnTopic: 20000,
      lastVideoAt: '2026-03-10',
      type: null,
      niche: null,
      evidenceUrl: null,
      commercialNotes: null,
    },
  ],
  videoTypes: [
    {
      type: 'tutorial',
      language: 'pt',
      videos: 40,
      medianViews: 900,
      recentVideos: 12,
      recentMedianViews: 700,
      recentTimesChannelMedian: null,
      recentTimesSample: 0,
    },
  ],
  searches: [
    {
      term: 'como gravar reunião',
      language: 'pt',
      filter: null,
      results: [
        {
          position: 1,
          videoId: 'third-1',
          title: 'Como gravar o Google Meet',
          channelName: 'Canal de tutoriais',
          views: 12000,
          occupant: 'creator',
          officialBrand: null,
        },
      ],
    },
  ],
  suggestions: [{ term: 'gravar reunião', language: 'pt', items: ['gravar reunião no meet'] }],
  statements: [
    {
      videoId: 'third-1',
      brand: 'Fathom',
      kind: 'praise',
      topic: 'plano grátis',
      language: 'pt',
      text: 'O plano grátis resolve para quem começa.',
      quote: null,
    },
  ],
  comments: [
    {
      videoId: 'third-1',
      videoTitle: 'Como gravar o Google Meet',
      brand: null,
      kind: 'question',
      topic: 'celular',
      language: 'pt',
      summary: 'pergunta se funciona no celular',
      quote: 'funciona no celular?',
      likes: 2,
    },
  ],
}

export const PAO_TRIGAL: YoutubeCompetitor = {
  ...FATHOM,
  name: 'Pão Trigal',
  channelUrl: 'https://www.youtube.com/channel/pao-trigal',
}

export const FORNO_DA_VILA: YoutubeCompetitor = {
  name: 'Forno da Vila',
  channelUrl: null,
  subscribers: null,
  videosListed: 0,
  videosReported: null,
  videosLast30Days: 0,
  videosLast90Days: 0,
  videosLast365Days: 0,
  medianViews: null,
  maxViews: null,
  medianDurationSeconds: null,
  mentions: { videos: 0, portuguese: 0, positive: 0, negative: 0, mixed: 0, neutral: 0, withCriticism: 0 },
  videos: [],
}

export const BAKERY_RESEARCH: Omit<YoutubeResearch, 'chapters'> = {
  ...YOUTUBE_RESEARCH,
  homeMarket: { name: 'Portugal', language: 'pt', currency: 'EUR' },
  competitors: [PAO_TRIGAL, FORNO_DA_VILA],
}
