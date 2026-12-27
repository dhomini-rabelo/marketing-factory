import {
  TiktokBrandMention,
  TiktokBrandMentionAnswer,
  TiktokCallToAction,
  TiktokContentSheet,
  TiktokInsideVideo,
  TiktokMediaFormat,
  TiktokPagesStudy,
  TiktokPageSource,
  TiktokPost,
  TiktokPostKind,
  TiktokQueryStatus,
  TiktokRoundData,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTone,
  TiktokValue,
  TiktokVideoSearch,
  TiktokVideoType,
  TiktokYesNo,
} from '@domain/competitor-analysis'

const VIDEO_ID_TIME_SHIFT = 32n
const UNCLASSIFIED = { missing: 'não classificado nesta leitura' }
const FIRST_SEQUENCE = 101
const FIRST_INSIDE_ITEM = 25

const BRAND_A = 'Marca A (exemplo)'
const BRAND_B = 'Marca B (exemplo)'
const BRAND_C = 'Marca C (exemplo)'

export const CREATOR_PROFILE_ITEMS: Record<string, number> = {
  'exemplo.criador1': 37,
  'exemplo.criador2': 38,
  'exemplo.criador3': 39,
  'exemplo.criador7': 40,
}

const SEARCH_ITEMS = [
  {
    item: 7,
    term: 'marca a exemplo',
    brand: BRAND_A,
    videos: [1, 2, 4, 5, 7, 8, 9],
  },
  {
    item: 8,
    term: 'marca a exemplo reunião',
    brand: BRAND_A,
    videos: [1, 3, 6, 10],
  },
  { item: 9, term: 'marca b exemplo', brand: BRAND_B, videos: [11] },
  { item: 10, term: 'marca b exemplo reunião', brand: BRAND_B, videos: [12] },
  { item: 11, term: 'marca c exemplo', brand: BRAND_C, videos: [] },
  { item: 12, term: 'marca c exemplo reunião', brand: BRAND_C, videos: [] },
]

function buildMention(brand: string, about: TiktokBrandMentionAnswer): TiktokBrandMention {
  const reasons: Record<TiktokBrandMentionAnswer, string> = {
    [TiktokBrandMentionAnswer.YES]: 'a legenda de exemplo cita a marca',
    [TiktokBrandMentionAnswer.NO]: 'a legenda de exemplo usa o nome com outro sentido',
    [TiktokBrandMentionAnswer.UNKNOWN]: 'a legenda de exemplo não deixa claro',
  }

  return { brand, about, reason: reasons[about] }
}

const ABOUT_A = [buildMention(BRAND_A, TiktokBrandMentionAnswer.YES)]
const ABOUT_B = [buildMention(BRAND_B, TiktokBrandMentionAnswer.YES)]

const VIDEOS: {
  account: string
  time: string
  mentions: TiktokBrandMention[]
  paidHashtag?: boolean
}[] = [
  {
    account: 'exemplo.criador1',
    time: '2026-12-10T12:00:00-03:00',
    mentions: ABOUT_A,
  },
  {
    account: 'exemplo.criador1',
    time: '2026-11-12T12:00:00-03:00',
    mentions: ABOUT_A,
  },
  {
    account: 'exemplo.criador1',
    time: '2026-12-20T12:00:00-03:00',
    mentions: ABOUT_A,
    paidHashtag: true,
  },
  {
    account: 'exemplo.criador2',
    time: '2026-12-05T12:00:00-03:00',
    mentions: [...ABOUT_A, ...ABOUT_B],
  },
  {
    account: 'exemplo.criador3',
    time: '2025-10-03T12:00:00-03:00',
    mentions: ABOUT_A,
  },
  {
    account: 'exemplo.criador4',
    time: '2026-12-24T00:05:00-03:00',
    mentions: ABOUT_A,
  },
  {
    account: 'exemplo.marcaa',
    time: '2026-12-08T12:00:00-03:00',
    mentions: ABOUT_A,
  },
  {
    account: 'exemplo.marcad',
    time: '2026-12-09T12:00:00-03:00',
    mentions: ABOUT_A,
  },
  {
    account: 'exemplo.criador5',
    time: '2026-11-20T12:00:00-03:00',
    mentions: [buildMention(BRAND_A, TiktokBrandMentionAnswer.NO)],
  },
  {
    account: 'exemplo.criador6',
    time: '2026-11-25T12:00:00-03:00',
    mentions: [buildMention(BRAND_A, TiktokBrandMentionAnswer.UNKNOWN)],
  },
  {
    account: 'exemplo.marcab',
    time: '2026-12-11T12:00:00-03:00',
    mentions: ABOUT_B,
  },
  {
    account: 'exemplo.criador7',
    time: '2026-12-14T12:00:00-03:00',
    mentions: ABOUT_B,
  },
]

export const EXAMPLE_SHEET: TiktokContentSheet = {
  onScreenText: 'Ata pronta no fim da reunião (exemplo)',
  about: 'Vídeo de exemplo sobre uma ferramenta de reunião.',
  theme: {
    kind: TiktokStatementKind.HYPOTHESIS,
    text: 'ata e resumo sem trabalho',
  },
  pain: {
    kind: TiktokStatementKind.HYPOTHESIS,
    text: 'anotar e participar ao mesmo tempo',
  },
  promise: {
    kind: TiktokStatementKind.HYPOTHESIS,
    text: 'sair da reunião com o resumo pronto',
  },
  mediaFormat: TiktokMediaFormat.VIDEO,
  videoType: TiktokVideoType.TALKING_PERSON,
  tone: TiktokTone.INFORMAL,
  humor: TiktokYesNo.NO,
  speaker: TiktokSpeaker.ACTOR,
  productEarly: TiktokYesNo.NO,
}

export function buildExampleSheet(theme: string, details: Partial<TiktokContentSheet> = {}): TiktokContentSheet {
  return { ...EXAMPLE_SHEET, theme: { kind: TiktokStatementKind.HYPOTHESIS, text: theme }, ...details }
}

const INSIDE_VIDEOS: {
  video: number
  country: TiktokValue
  paidLabelSeen: TiktokInsideVideo['paidLabelSeen']
  sheet: TiktokContentSheet
}[] = [
  { video: 1, country: 'BR', paidLabelSeen: true, sheet: EXAMPLE_SHEET },
  {
    video: 2,
    country: 'BR',
    paidLabelSeen: false,
    sheet: buildExampleSheet('ata e resumo sem trabalho', {
      videoType: TiktokVideoType.DEMONSTRATION,
      speaker: TiktokSpeaker.SCREEN_ONLY,
      productEarly: TiktokYesNo.YES,
      onScreenText: 'Resumo em um clique (exemplo)',
    }),
  },
  {
    video: 4,
    country: 'US',
    paidLabelSeen: false,
    sheet: buildExampleSheet('robô na chamada', {
      videoType: TiktokVideoType.SKIT,
      humor: TiktokYesNo.YES,
      pain: { kind: TiktokStatementKind.HYPOTHESIS, text: 'um convidado a mais na chamada' },
      promise: { kind: TiktokStatementKind.HYPOTHESIS, text: 'anotar sem robô' },
      onScreenText: 'Quem é esse convidado? (exemplo)',
    }),
  },
  {
    video: 5,
    country: 'PH',
    paidLabelSeen: { missing: 'a página não mostrou o selo' },
    sheet: buildExampleSheet('robô na chamada', {
      tone: TiktokTone.NEUTRAL,
      speaker: TiktokSpeaker.CREATOR,
      pain: { kind: TiktokStatementKind.HYPOTHESIS, text: 'um convidado a mais na chamada' },
      promise: { kind: TiktokStatementKind.HYPOTHESIS, text: 'anotar sem robô' },
      onScreenText: 'Reunião sem robô (exemplo)',
    }),
  },
  {
    video: 12,
    country: { missing: 'a página não mostrou o país' },
    paidLabelSeen: false,
    sheet: buildExampleSheet('ata e resumo sem trabalho', { videoType: TiktokVideoType.TUTORIAL }),
  },
]

export function buildVideoId(time: string, sequence: number): string {
  const seconds = BigInt(Date.parse(time) / 1000)

  return String((seconds << VIDEO_ID_TIME_SHIFT) + BigInt(sequence))
}

function readVideoIdOf(video: number): string {
  return buildVideoId(VIDEOS[video - 1].time, FIRST_SEQUENCE + video - 1)
}

function buildBrandHashtag({ brand }: TiktokBrandMention): string {
  return brand.replace(/[^a-z]/gi, '').toLowerCase()
}

function buildSearchPost(video: number): TiktokPost {
  const { account, mentions, paidHashtag } = VIDEOS[video - 1]
  const videoId = readVideoIdOf(video)
  const searchItems = SEARCH_ITEMS.filter((search) => search.videos.includes(video)).map((search) => search.item)
  const insideItems = INSIDE_VIDEOS.flatMap((inside, index) =>
    inside.video === video ? [FIRST_INSIDE_ITEM + index] : [],
  )
  const profileItem = CREATOR_PROFILE_ITEMS[account]
  const profileItems = profileItem === undefined ? [] : [profileItem]

  return {
    videoId,
    account,
    kind: TiktokPostKind.VIDEO,
    url: `https://www.tiktok.com/@${account}/video/${videoId}`,
    seenIn: [...searchItems, ...insideItems, ...profileItems],
    views: String(1200 + video * 340),
    viewsItem: searchItems[0],
    caption: `Vídeo de exemplo ${video}`,
    hashtags: [paidHashtag ? 'publi' : 'exemplo', ...mentions.map(buildBrandHashtag)],
    pinned: false,
    theme: UNCLASSIFIED,
    format: UNCLASSIFIED,
    hook: UNCLASSIFIED,
    language: UNCLASSIFIED,
    brandMentions: mentions,
  }
}

export function buildExampleSearchPages(
  readAt: string,
): Pick<TiktokRoundData, 'queries'> & Pick<TiktokPagesStudy, 'pages' | 'posts' | 'searches' | 'insideVideos'> {
  const searches: TiktokVideoSearch[] = SEARCH_ITEMS.map(({ item, term, brand, videos }) => ({
    item,
    term,
    brand,
    videoIds: videos.map(readVideoIdOf),
  }))
  const insideVideos: TiktokInsideVideo[] = INSIDE_VIDEOS.map(({ video, country, paidLabelSeen, sheet }, index) => ({
    item: FIRST_INSIDE_ITEM + index,
    videoId: readVideoIdOf(video),
    country,
    paidLabelSeen,
    sheet,
    opening: `Abertura de exemplo ${video}`,
    callToAction: TiktokCallToAction.FREE_TRIAL,
    likes: String(80 + video * 12),
    saves: String(9 + video),
    comments: String(3 + video),
    commentQuestions: [],
  }))
  const items = [...searches, ...insideVideos].map((entry) => entry.item)

  return {
    queries: items.map((item) => ({
      number: item,
      status: TiktokQueryStatus.DONE,
      reason: null,
    })),
    pages: items.map((item) => ({
      item,
      source: TiktokPageSource.FILE,
      fileName: `exemplo-item-${item}.html`,
      readAt,
    })),
    posts: VIDEOS.map((_, index) => buildSearchPost(index + 1)),
    searches,
    insideVideos,
  }
}
