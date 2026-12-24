export type YoutubeLanguage = 'pt' | 'en' | 'other'
export type YoutubeVideoType =
  | 'tutorial' | 'review' | 'comparison' | 'list' | 'demo'
  | 'news' | 'institutional' | 'use_case' | 'other'
export type YoutubeCommercialSignal = 'none' | 'affiliate' | 'own_product' | 'sponsored'
export type YoutubeTone = 'positive' | 'negative' | 'mixed' | 'neutral'
export type YoutubeCreatorType =
  | 'general_tutorials' | 'ai_automation' | 'software_reviews' | 'technology' | 'productivity'
  | 'education' | 'niche_professional' | 'business_sales' | 'project_management' | 'other'
export type YoutubeStatementKind =
  | 'praise' | 'criticism' | 'price' | 'privacy' | 'pain' | 'feature_request'
export type YoutubeCommentKind =
  | 'question' | 'usage' | 'praise' | 'criticism' | 'request' | 'objection'
export type YoutubeSearchOccupant = 'creator' | 'unclassified' | 'official' | 'category'

// Trechos em sequência: juntar os `text` reconstrói a frase; `url` não nula vira link.
export type TextSegment = { text: string; url: string | null }
export type ResearchNote = { title: string | null; body: TextSegment[] }

export type YoutubeOfficialVideo = {
  id: string
  title: string
  views: number
  durationSeconds: number | null
  publishedAt: string | null          // YYYY-MM-DD, aproximada
  timesChannelMedian: number | null
  isOutlier: boolean                  // >= 10x a mediana e >= 10x os inscritos
  likesPerThousandViews: number | null
}

export type YoutubeCompetitor = {
  name: string                        // igual ao nome no app: 'tl;dv', 'Fireflies.ai', 'Otter.ai'...
  channelUrl: string
  subscribers: number | null
  videosListed: number                // vídeos que a coleta leu
  videosReported: number | null       // total que o canal informa
  videosLast30Days: number
  videosLast90Days: number
  videosLast365Days: number
  medianViews: number | null          // aceita ,5
  maxViews: number | null
  medianDurationSeconds: number | null
  mentions: {                         // só vídeos de terceiros
    videos: number                    // = positive + negative + mixed + neutral
    portuguese: number
    positive: number
    negative: number
    mixed: number
    neutral: number
    withCriticism: number
  }
  notes: ResearchNote[]               // o que os vídeos de terceiros dizem da marca
  videos: YoutubeOfficialVideo[]      // ordem: mais vistos primeiro
}

export type YoutubeThirdPartyVideo = {
  id: string
  title: string
  channelId: string
  channelName: string
  views: number
  publishedAt: string | null
  language: YoutubeLanguage
  type: YoutubeVideoType
  mainBrand: string | null
  commercialSignal: YoutubeCommercialSignal
  commercialExcerpt: string | null
  timesChannelMedian: number | null
  basis: 'transcript' | 'metadata'    // metadata: classificado sem ouvir o vídeo
  summary: string | null
  brands: { name: string; tone: YoutubeTone; verdict: string | null }[]
}

export type YoutubeCreator = {
  channelId: string
  name: string
  url: string
  language: YoutubeLanguage
  country: string | null
  subscribers: number | null
  typicalViews: number | null         // mediana dos vídeos recentes listados
  videosOnTopic: number
  viewsOnTopic: number
  lastVideoAt: string | null          // último vídeo coletado, não o último do canal
  type: YoutubeCreatorType | null
  niche: string | null
  fit: 0 | 1 | 2 | 3 | null           // null: canal não avaliado a fundo
  reason: string | null
  evidenceUrl: string | null
  commercialNotes: string | null
}

export type YoutubeOutreach = {
  order: number                       // 1 a 14
  stage: 'brazil' | 'english'
  channelId: string                   // existe em creators
  proofVideoId: string                // existe em videos
  proofLabel: string
  reason: TextSegment[] | null        // null nos 4 em inglês: o relatório só traz o cuidado
  caution: TextSegment[]
}

export type YoutubeVideoTypeStats = {
  type: YoutubeVideoType
  language: 'pt' | 'en'
  videos: number
  medianViews: number
  recentVideos: number                // publicados em 2025 e 2026
  recentMedianViews: number | null
  recentTimesChannelMedian: number | null
  recentTimesSample: number           // quantos vídeos sustentam a coluna acima
}

export type YoutubeSearch = {
  term: string
  language: YoutubeLanguage
  filter: string | null
  results: {
    position: number                  // 1 a 5; posições sem vídeo não aparecem
    videoId: string
    title: string
    channelName: string
    views: number | null
    occupant: YoutubeSearchOccupant
    officialBrand: string | null
  }[]
}

export type YoutubeStatement = {
  videoId: string                     // existe em videos
  brand: string | null
  kind: YoutubeStatementKind
  topic: string                       // rótulo pronto em pt-BR
  language: YoutubeLanguage
  text: string                        // paráfrase da análise
  quote: string | null                // trecho literal, no idioma original
}

// Sem autor, por contrato. Nenhum campo de nome, @, avatar ou link de perfil.
export type YoutubeComment = {
  videoId: string                     // 50 dos 501 são de vídeos fora de `videos`
  videoTitle: string                  // use este título, não procure em `videos`
  brand: string | null
  kind: YoutubeCommentKind
  topic: string
  language: YoutubeLanguage
  summary: string
  quote: string | null                // null quando o texto original tinha @
  likes: number | null
}

export type YoutubeGap = {
  order: number
  title: string
  audience: string
  searchTerm: string | null           // null: nenhum termo confirmado
  isBet: boolean
  evidence: TextSegment[]
}

export type YoutubeResearchNotes = Record<
  | 'officialChannels' | 'outliers' | 'everyday' | 'creators' | 'sponsorship' | 'outreach'
  | 'videoTypes' | 'smallChannels' | 'themes' | 'suggestions' | 'searches' | 'mentions'
  | 'allBrands' | 'questions' | 'plan' | 'production' | 'creatorSteps' | 'limits' | 'method',
  ResearchNote[]
>

export type YoutubeResearch = {
  collectedAt: string                 // YYYY-MM-DD
  sample: {
    searches: number
    suggestionQueries: number
    videosRead: number
    videosOnTopic: number
    videosWithTranscript: number
    officialVideos: number
    commentsAnalyzed: number
    commentedVideos: number
    creatorsEvaluated: number
  }
  lead: ResearchNote[]
  conclusions: ResearchNote[]
  recommendation: ResearchNote
  notes: YoutubeResearchNotes
  competitors: YoutubeCompetitor[]
  videos: YoutubeThirdPartyVideo[]    // mais vistos primeiro
  creators: YoutubeCreator[]          // melhor encaixe primeiro; não avaliados no fim
  outreach: YoutubeOutreach[]
  videoTypes: YoutubeVideoTypeStats[]
  searches: YoutubeSearch[]
  suggestions: { term: string; language: YoutubeLanguage; items: string[] }[]
  statements: YoutubeStatement[]
  comments: YoutubeComment[]          // mais curtidos primeiro
  gaps: YoutubeGap[]
}
