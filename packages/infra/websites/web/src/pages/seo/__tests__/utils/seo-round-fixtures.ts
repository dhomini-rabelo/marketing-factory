import { CompetitorRole } from '@/api/models/competitor'
import { SeoRoundStatus, SeoTool, type SeoCompetitor, type SeoRound, type SeoRoundSummary } from '@/api/models/seo'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'

export const PROJECT_ID = 'p1'
export const COMPETITOR_NAME = 'Cally'
export const ROUND_COLLECTED_AT = '2026-12-01'

type SampleItemInput = {
  url: string
  title: string
  publishedAt: string | null
}

const roundSummary: SeoRoundSummary = {
  id: 'r1',
  number: 1,
  tool: SeoTool.CLAUDE_CODE,
  collectedAt: ROUND_COLLECTED_AT,
  status: SeoRoundStatus.COMPLETE,
  isLatest: true,
}

export function buildSampleItem({ url, title, publishedAt }: SampleItemInput) {
  return { url, pageType: 'blog', publishedAt, numbers: {}, texts: { sampleRole: 'recent', title } }
}

function buildRound(): SeoRound {
  return {
    id: 'r1',
    tool: SeoTool.CLAUDE_CODE,
    collectedAt: ROUND_COLLECTED_AT,
    note: '',
    market: 'Brasil, português',
    status: SeoRoundStatus.COMPLETE,
    missing: [],
    warnings: [],
    searches: [],
    pagesRead: 10,
    competitors: [
      {
        name: COMPETITOR_NAME,
        role: CompetitorRole.MAIN,
        collected: true,
        pagesRead: 10,
        profile: { url: 'https://www.cally.com/', numbers: { sitemapUrlsMainLanguage: 1000 }, texts: { limits: '' } },
        comparisons: [],
        clusters: [],
      },
    ],
    documents: [],
  }
}

function buildCompetitorDetail(items: object[]): SeoCompetitor {
  return {
    name: COMPETITOR_NAME,
    profile: {},
    categories: [],
    clusters: [],
    comparisons: [],
    examples: [],
    folders: [],
    items,
    audiences: [],
    documents: [],
  }
}

export function buildRoundRoutes(items: object[]): MockRoutes {
  return {
    [`GET ${API_ROUTES.seo.rounds(PROJECT_ID)}`]: { body: { rounds: [roundSummary] } },
    [`GET ${API_ROUTES.seo.round(PROJECT_ID, 'latest')}`]: { body: buildRound() },
    [`GET ${API_ROUTES.seo.competitor(PROJECT_ID, 'r1', COMPETITOR_NAME)}`]: { body: buildCompetitorDetail(items) },
  }
}
