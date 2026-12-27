import {
  TiktokCallToAction,
  TiktokCreator,
  TiktokMarket,
  TiktokPagesStudy,
  TiktokPageSource,
  TiktokPost,
  TiktokPostKind,
  TiktokProfile,
  TiktokQueryStatus,
  TiktokRoundData,
  TiktokValue,
} from '@domain/competitor-analysis'
import { buildExampleSheet, buildVideoId, CREATOR_PROFILE_ITEMS } from './seed-demo-tiktok-ugc'

const FIRST_SEQUENCE = 301
const UNCLASSIFIED = { missing: 'não classificado nesta leitura' }
const NUMBER_NOT_SHOWN = { missing: 'a página não mostrou o número' }
const NOT_ANNOTATED = { missing: 'não anotado neste exemplo' }
const PROFILE_NOT_OPENED = { number: 41, reason: 'a página não abriu' }

const PROFILES: { account: string; followers: TiktokValue; videoTotal?: number }[] = [
  { account: 'exemplo.criador1', followers: '48.2K' },
  { account: 'exemplo.criador2', followers: '126.4K' },
  { account: 'exemplo.criador3', followers: '9120', videoTotal: 1 },
  { account: 'exemplo.criador7', followers: NUMBER_NOT_SHOWN },
]

const PROFILE_ONLY_POSTS: { account: string; days: string[]; views?: Record<string, string | null> }[] = [
  {
    account: 'exemplo.criador1',
    days: [
      '2026-09-24',
      '2026-10-01',
      '2026-10-08',
      '2026-10-15',
      '2026-10-22',
      '2026-10-29',
      '2026-11-05',
      '2026-11-19',
      '2026-11-26',
      '2026-12-03',
      '2026-12-17',
    ],
  },
  {
    account: 'exemplo.criador2',
    days: ['2026-11-20', '2026-11-27', '2026-12-02', '2026-12-11', '2026-12-18'],
    views: { '2026-12-11': '15.3K' },
  },
  { account: 'exemplo.criador7', days: ['2026-12-16'], views: { '2026-12-16': null } },
]

const ANNOTATED_CREATORS = [
  {
    account: 'exemplo.criador1',
    market: TiktokMarket.BRAZIL,
    country: 'BR',
    type: 'Rotina de trabalho',
    reason: 'Exemplo: publica toda semana e fala de ata e resumo de reunião.',
    theme: 'ata e resumo sem trabalho',
  },
  {
    account: 'exemplo.criador2',
    market: TiktokMarket.ABROAD,
    country: 'US',
    type: 'Comparação de ferramentas',
    reason: 'Exemplo: fala do robô na chamada para um público de fora.',
    theme: 'robô na chamada',
  },
  {
    account: 'exemplo.criador4',
    market: TiktokMarket.BRAZIL,
    country: 'BR',
    type: 'Dicas de produtividade',
    reason: 'Exemplo: tem um vídeo recente sobre uma das marcas buscadas.',
    theme: 'ata e resumo sem trabalho',
  },
]

function buildProfilePosts(): TiktokPost[] {
  const posts = PROFILE_ONLY_POSTS.flatMap(({ account, days, views = {} }) =>
    days.map((day) => ({ account, time: `${day}T12:00:00-03:00`, views: views[day] })),
  )

  return posts.map(({ account, time, views }, index) => {
    const item = CREATOR_PROFILE_ITEMS[account]
    const videoId = buildVideoId(time, FIRST_SEQUENCE + index)
    const shown = views !== null

    return {
      videoId,
      account,
      kind: TiktokPostKind.VIDEO,
      url: `https://www.tiktok.com/@${account}/video/${videoId}`,
      seenIn: [item],
      views: shown ? (views ?? String(700 + index * 90)) : NUMBER_NOT_SHOWN,
      viewsItem: shown ? item : undefined,
      caption: `Post de perfil de exemplo ${index + 1}`,
      hashtags: ['exemplo'],
      pinned: false,
      theme: UNCLASSIFIED,
      format: UNCLASSIFIED,
      hook: UNCLASSIFIED,
      language: UNCLASSIFIED,
    }
  })
}

function buildAnnotatedCreators(): TiktokCreator[] {
  return ANNOTATED_CREATORS.map(({ account, theme, ...creator }, index) => {
    const evidence = { origin: 'example' as const, statement: `Anotação inventada sobre ${account}.` }

    return {
      ...creator,
      handle: account,
      followers: NOT_ANNOTATED,
      views: NOT_ANNOTATED,
      sponsored: NOT_ANNOTATED,
      video: {
        id: `video-criador-exemplo-${index + 1}`,
        opening: `Abertura de exemplo do criador ${index + 1}`,
        callToAction: TiktokCallToAction.FREE_TRIAL,
        views: NOT_ANNOTATED,
        sheet: buildExampleSheet(theme),
        evidence,
      },
      evidence,
    }
  })
}

export function buildExampleCreatorPages(
  readAt: string,
): Pick<TiktokRoundData, 'queries'> &
  Pick<TiktokPagesStudy, 'pages' | 'profiles' | 'posts'> &
  Pick<TiktokRoundData['creators'], 'fromTool'> {
  const profiles: TiktokProfile[] = PROFILES.map((profile) => ({
    ...profile,
    item: CREATOR_PROFILE_ITEMS[profile.account],
    owner: { creator: true },
  }))

  return {
    queries: [
      ...profiles.map(({ item }) => ({ number: item, status: TiktokQueryStatus.DONE, reason: null })),
      { ...PROFILE_NOT_OPENED, status: TiktokQueryStatus.NOT_SEEN },
    ],
    pages: profiles.map(({ item, account }) => ({
      item,
      source: TiktokPageSource.FILE,
      fileName: `perfil-${account}.html`,
      readAt,
    })),
    profiles,
    posts: buildProfilePosts(),
    fromTool: buildAnnotatedCreators(),
  }
}
