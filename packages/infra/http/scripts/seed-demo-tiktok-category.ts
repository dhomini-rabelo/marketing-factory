import {
  TiktokCallToAction,
  TiktokContentSheet,
  TiktokInsideVideo,
  TiktokMediaFormat,
  TiktokPageSource,
  TiktokPost,
  TiktokPostKind,
  TiktokQueryStatus,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTone,
  TiktokVideoSearch,
  TiktokVideoType,
  TiktokYesNo,
} from '@domain/competitor-analysis'
import { buildExampleSearchPages, buildVideoId, EXAMPLE_SHEET } from './seed-demo-tiktok-ugc'

const FIRST_SEQUENCE = 201
const FIRST_CAPTION_NUMBER = 13
const FIRST_INSIDE_ITEM = 30
const UNCLASSIFIED = { missing: 'não classificado nesta leitura' }
const VIEWS_NOT_SHOWN = { missing: 'a página não mostrou o número' }
const PAGE_NOT_OPENED = { item: 22, reason: 'a página não abriu' }

const CATEGORY_SEARCHES = [
  { item: 19, term: 'ata de reunião', videos: [1, 2, 3, 4, 5, 6] },
  { item: 20, term: 'resumir reunião com IA', videos: [7, 2, 8] },
  { item: 21, term: 'transcrever reunião', videos: [] },
  { item: 23, term: 'AI meeting notes', videos: [9, 10, 11] },
  { item: 24, term: 'meeting transcription', videos: [12, 13] },
]

const VIDEOS: { account: string; time: string; hashtags: string[]; format?: string; views?: null }[] = [
  {
    account: 'exemplo.categoria1',
    time: '2026-12-18T12:00:00-03:00',
    hashtags: ['reuniao', 'atadereuniao', 'produtividade'],
    format: 'Demonstração na tela',
  },
  {
    account: 'exemplo.categoria2',
    time: '2026-12-16T12:00:00-03:00',
    hashtags: ['reuniao', 'trabalhoremoto'],
    format: 'Esquete de escritório',
  },
  { account: 'exemplo.categoria3', time: '2026-12-12T12:00:00-03:00', hashtags: ['atadereuniao', 'rotinadetrabalho'] },
  {
    account: 'exemplo.categoria4',
    time: '2026-12-07T12:00:00-03:00',
    hashtags: ['produtividade', 'gestaodetempo'],
    format: 'Relato de quem usa',
  },
  { account: 'exemplo.categoria5', time: '2026-11-28T12:00:00-03:00', hashtags: ['reuniao', 'homeoffice'] },
  { account: 'exemplo.categoria6', time: '2026-11-15T12:00:00-03:00', hashtags: ['reuniaoonline'] },
  {
    account: 'exemplo.categoria1',
    time: '2026-12-21T12:00:00-03:00',
    hashtags: ['reuniao', 'produtividade', 'atadereuniao'],
    format: 'Demonstração na tela',
  },
  { account: 'exemplo.categoria7', time: '2026-12-02T12:00:00-03:00', hashtags: ['homeoffice', 'gestaodetempo'] },
  {
    account: 'exemplo.categoria1',
    time: '2026-12-23T12:00:00-03:00',
    hashtags: ['reuniaoonline'],
    format: 'Demonstração na tela',
  },
  { account: 'exemplo.categoria8', time: '2026-12-13T12:00:00-03:00', hashtags: [] },
  { account: 'exemplo.categoria9', time: '2026-11-30T12:00:00-03:00', hashtags: [] },
  { account: 'exemplo.categoria10', time: '2026-12-04T12:00:00-03:00', hashtags: [] },
  { account: 'exemplo.categoria11', time: '2026-12-01T12:00:00-03:00', hashtags: [], views: null },
]

function buildSheet(theme: string, details: Partial<TiktokContentSheet>): TiktokContentSheet {
  return { ...EXAMPLE_SHEET, theme: { kind: TiktokStatementKind.HYPOTHESIS, text: theme }, ...details }
}

const INSIDE_VIDEOS: (Pick<TiktokInsideVideo, 'country' | 'sheet' | 'likes' | 'saves' | 'commentQuestions'> & {
  video: number
})[] = [
  {
    video: 1,
    country: 'BR',
    sheet: buildSheet('ata e resumo sem trabalho', {
      videoType: TiktokVideoType.DEMONSTRATION,
      speaker: TiktokSpeaker.SCREEN_ONLY,
      productEarly: TiktokYesNo.YES,
    }),
    likes: '120',
    saves: '310',
    commentQuestions: [],
  },
  {
    video: 2,
    country: 'BR',
    sheet: buildSheet('excesso de reunião', {
      videoType: TiktokVideoType.SKIT,
      humor: TiktokYesNo.YES,
      onScreenText: 'Mais uma reunião (exemplo)',
    }),
    likes: '940',
    saves: '41',
    commentQuestions: [
      'Funciona em português? (exemplo)',
      'Tem plano grátis? (exemplo)',
      'Grava reunião presencial? (exemplo)',
      'Precisa do robô na chamada? (exemplo)',
      'Como manda a ata para o time? (exemplo)',
    ],
  },
  {
    video: 7,
    country: 'BR',
    sheet: buildSheet('ata e resumo sem trabalho', {
      videoType: TiktokVideoType.TUTORIAL,
      tone: TiktokTone.NEUTRAL,
      mediaFormat: TiktokMediaFormat.CAROUSEL,
    }),
    likes: '610',
    saves: '87',
    commentQuestions: ['Qual é o nome da ferramenta? (exemplo)'],
  },
  {
    video: 9,
    country: 'US',
    sheet: buildSheet('ata e resumo sem trabalho', {
      videoType: TiktokVideoType.DEMONSTRATION,
      tone: TiktokTone.NEUTRAL,
    }),
    likes: { missing: 'a página não mostrou o número' },
    saves: '33',
    commentQuestions: [],
  },
]

function readVideoIdOf(video: number): string {
  return buildVideoId(VIDEOS[video - 1].time, FIRST_SEQUENCE + video - 1)
}

function buildCategoryPost(video: number): TiktokPost {
  const { account, hashtags, format, views } = VIDEOS[video - 1]
  const videoId = readVideoIdOf(video)
  const searchItems = CATEGORY_SEARCHES.filter((search) => search.videos.includes(video)).map((search) => search.item)
  const insideItems = INSIDE_VIDEOS.flatMap((inside, index) =>
    inside.video === video ? [FIRST_INSIDE_ITEM + index] : [],
  )
  const shown = views === undefined

  return {
    videoId,
    account,
    kind: TiktokPostKind.VIDEO,
    url: `https://www.tiktok.com/@${account}/video/${videoId}`,
    seenIn: [...searchItems, ...insideItems],
    views: shown ? String(900 + video * 410) : VIEWS_NOT_SHOWN,
    viewsItem: shown ? searchItems[0] : undefined,
    caption: `Vídeo de exemplo ${FIRST_CAPTION_NUMBER + video - 1}`,
    hashtags,
    pinned: false,
    theme: UNCLASSIFIED,
    format: format ? { kind: TiktokStatementKind.HYPOTHESIS, text: format } : UNCLASSIFIED,
    hook: UNCLASSIFIED,
    language: UNCLASSIFIED,
  }
}

export function buildExampleCategoryPages(readAt: string): ReturnType<typeof buildExampleSearchPages> {
  const searches: TiktokVideoSearch[] = CATEGORY_SEARCHES.map(({ item, term, videos }) => ({
    item,
    term,
    brand: null,
    videoIds: videos.map(readVideoIdOf),
  }))
  const insideVideos: TiktokInsideVideo[] = INSIDE_VIDEOS.map(({ video, ...inside }, index) => ({
    ...inside,
    item: FIRST_INSIDE_ITEM + index,
    videoId: readVideoIdOf(video),
    paidLabelSeen: false,
    opening: `Abertura de exemplo ${FIRST_CAPTION_NUMBER + video - 1}`,
    callToAction: TiktokCallToAction.FREE_TRIAL,
    comments: String(6 + video),
  }))
  const items = [...searches, ...insideVideos].map((entry) => entry.item)

  return {
    queries: [
      ...items.map((item) => ({ number: item, status: TiktokQueryStatus.DONE, reason: null })),
      { number: PAGE_NOT_OPENED.item, status: TiktokQueryStatus.NOT_SEEN, reason: PAGE_NOT_OPENED.reason },
    ],
    pages: items.map((item) => ({ item, source: TiktokPageSource.FILE, fileName: `exemplo-item-${item}.html`, readAt })),
    posts: VIDEOS.map((_, index) => buildCategoryPost(index + 1)),
    searches,
    insideVideos,
  }
}
