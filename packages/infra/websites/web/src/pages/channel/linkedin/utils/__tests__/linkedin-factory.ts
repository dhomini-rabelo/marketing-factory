import { FindingKind } from '@/api/models/channel-analysis'
import type {
  LinkedinCompetitorHttp,
  LinkedinPost,
  NewsletterData,
  NewsletterItem,
  PeopleData,
  Representative,
} from '@/api/models/linkedin-competitor'

const POST_URL_PREFIX = 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000'

export function buildPost(overrides: Partial<LinkedinPost> = {}): LinkedinPost {
  return {
    publishedAt: '2026-12-02',
    format: 'carousel',
    text: 'Você ainda valida hipótese só com entrevista? Veja 5 erros que custam meses de projeto.',
    textTruncated: false,
    links: [],
    hashtags: ['#pesquisademercado'],
    reactions: 410,
    comments: 31,
    reposts: 22,
    author: 'Alfa Pesquisa',
    isRepost: false,
    isPinned: false,
    url: `${POST_URL_PREFIX}101/`,
    ...overrides,
  }
}

export function buildCompetitorData(
  overrides: Partial<LinkedinCompetitorHttp> = {},
): LinkedinCompetitorHttp {
  const answer = { text: 'Resposta do relatório.', kind: FindingKind.FACT, url: `${POST_URL_PREFIX}101/` }
  return {
    schema: 'linkedin-competitor/v1',
    name: 'Alfa Pesquisa',
    normalizedName: 'alfa pesquisa',
    competitor: 'Alfa Pesquisa',
    pageUrl: 'https://www.linkedin.com/company/alfa-pesquisa-exemplo/',
    followers: 18400,
    status: 'complete',
    collectedAt: '2026-12-05T14:30:00.000Z',
    limits: { notes: [] },
    posts: [buildPost()],
    reading: {
      format: answer,
      topics: answer,
      frequency: answer,
      tone: answer,
      cta: answer,
      topPost: answer,
    },
    ...overrides,
  }
}

export function buildRepresentative(overrides: Partial<Representative> = {}): Representative {
  return {
    name: 'Marina Teixeira',
    title: 'CEO e cofundadora, Alfa Pesquisa',
    seniority: 'c-level',
    profileUrl: 'https://www.linkedin.com/in/marina-teixeira-exemplo/',
    engagement: [
      { postUrl: `${POST_URL_PREFIX}101/`, kind: 'reaction' },
      { postUrl: `${POST_URL_PREFIX}103/`, kind: 'reaction' },
      { postUrl: `${POST_URL_PREFIX}105/`, kind: 'comment' },
    ],
    postsStatus: 'read',
    posts: [
      {
        publishedAt: '2026-12-03',
        format: 'text',
        text: 'Três anos atrás recusamos um cliente grande para manter a metodologia.',
        textTruncated: false,
        reactions: 960,
        comments: 74,
        reposts: 18,
        isRepost: false,
        url: `${POST_URL_PREFIX}301/`,
      },
    ],
    reading: {
      text: 'Posta em primeira pessoa, sobre decisões da empresa e bastidores.',
      kind: FindingKind.FACT,
      url: `${POST_URL_PREFIX}301/`,
    },
    ...overrides,
  }
}

export function buildPeople(overrides: Partial<PeopleData> = {}): PeopleData {
  return {
    sample: { postsRead: 10, commentsRead: 200, reactionsListRead: true },
    audience: {
      basis: 'commenters-and-reactors',
      roles: [{ label: 'Gerente de pesquisa', count: 52 }],
      sectors: [{ label: 'Tecnologia e software', count: 74 }],
      note: 'Cargos e setores de quem comentou e de quem reagiu.',
    },
    commenters: {
      byRole: [
        { role: 'Analista de insights', seniority: 'specialist', comments: 34 },
        { role: 'Gerente de pesquisa', seniority: 'manager', comments: 20 },
        { role: 'Gerente de produto', seniority: 'manager', comments: 16 },
        { role: 'CEO ou fundador(a)', seniority: 'c-level', comments: 12 },
      ],
      unknownRole: 20,
    },
    representatives: [buildRepresentative()],
    ...overrides,
  }
}

export function buildNewsletterItem(overrides: Partial<NewsletterItem> = {}): NewsletterItem {
  return {
    name: 'Radar Alfa: pesquisa na prática',
    url: 'https://www.linkedin.com/newsletters/radar-alfa-7000000000000000001/',
    frequency: 'Quinzenal',
    subscribers: 4200,
    editions: [
      { title: 'Edição sem data', publishedAt: null, url: null },
      { title: 'Edição antiga', publishedAt: '2026-10-30', url: null },
      { title: 'Edição nova', publishedAt: '2026-11-27', url: null },
    ],
    reading: null,
    ...overrides,
  }
}

export function buildNewsletter(overrides: Partial<NewsletterData> = {}): NewsletterData {
  return {
    status: 'has',
    note: null,
    items: [buildNewsletterItem()],
    ...overrides,
  }
}
