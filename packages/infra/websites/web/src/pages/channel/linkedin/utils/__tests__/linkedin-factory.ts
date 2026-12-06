import { FindingKind } from '@/api/models/channel-analysis'
import type { LinkedinCompetitorHttp, LinkedinPost } from '@/api/models/linkedin-competitor'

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
