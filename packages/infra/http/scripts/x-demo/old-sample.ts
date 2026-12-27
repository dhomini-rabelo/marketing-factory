import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SEO_DEMO_COMPETITORS } from '../seed-demo-seo'
import { sendJson } from '../send-json'
import { createXProject, SeededXRound } from './rounds'
import type { XPeriod, XQuarter } from './shared'

type SamplePost = {
  url: string
  publishedAt: string
  text: string
  textTruncated: boolean
  language: string | null
  format: string
  likes: number | null
  replies: number | null
  reposts: number | null
}

type SampleAccount = {
  name: string
  site: string
  handle: string
  displayName: string
  bio: string | null
  joinedAt: string
  followers: number
  following: number
  totalPosts: number
  postsSeen: number
  posts: SamplePost[]
}

type Sample = {
  collectedAt: string
  accounts: SampleAccount[]
}

const FIXTURE_PATH = fileURLToPath(new URL('../fixtures/x/old-sample.json', import.meta.url))
const SAMPLE_NOTE =
  'Amostra real, lida sem login pelo embed oficial em 24/12/2026. São posts antigos e espalhados, não a coleta de 12 meses.'

function buildPost({ likes, replies, reposts, ...post }: SamplePost) {
  return {
    ...post,
    source: 'recent',
    textPt: null,
    isThread: false,
    threadLength: null,
    videoDurationSeconds: null,
    theme: null,
    opening: 'other',
    ctaType: 'none',
    cta: null,
    links: [],
    mentionedCompetitors: [],
    isPinned: false,
    isRepost: false,
    metrics: { views: null, likes, replies, reposts, bookmarks: null },
    metricsApproximate: false,
    opened: false,
    repliesRead: 0,
    imageText: null,
    structure: null,
    promise: null,
    whyItWorked: null,
    video: null,
  }
}

function buildSampleDocument(account: SampleAccount, collectedAt: string, quarters: XQuarter[]) {
  const dates = account.posts.map((post) => post.publishedAt).sort()
  const period = { start: dates[0], end: dates[dates.length - 1] }
  const notRead = 'not_started'

  return {
    collectedAt,
    status: 'partial',
    profile: {
      status: 'found',
      handle: account.handle,
      url: `https://x.com/${account.handle}`,
      handleSource: 'official_site',
      handleEvidence: `Link no site oficial ${account.site}`,
      displayName: account.displayName,
      bio: account.bio,
      website: account.site,
      joinedAt: account.joinedAt,
      followers: account.followers,
      following: account.following,
      totalPosts: account.totalPosts,
      countsApproximate: false,
      verification: 'unknown',
    },
    period,
    stages: { recent: 'interrupted', best: notRead, inside: notRead, conversations: notRead, mentions: notRead, people: notRead },
    recent: { ...period, oldestPostRead: period.start, reachedLimit: false, wasInterrupted: true, isContinuous: false },
    coverage: quarters.map(({ quarter, start, end }) => ({ quarter, start, end, query: null, method: null, resultsRead: 0, valid: 0, status: notRead, reachedLimit: false })),
    searchCheck: { status: 'not_possible', expected: 0, found: 0 },
    themes: [],
    posts: account.posts.map(buildPost),
    signals: [],
    mentions: [],
    mentionSearches: [],
    positioning: { promise: null, audience: null, proof: null, difference: null },
    summary: [],
    representatives: [],
    representativeSearch: { queries: [], profilesOpened: 0 },
    limits: {
      postsSeen: account.postsSeen,
      notes: SAMPLE_NOTE,
      missing: [
        { field: 'metrics.views', reason: 'O embed não mostra visualizações.' },
        { field: 'recent', reason: 'O embed devolve posts antigos e pula períodos.' },
      ],
    },
  }
}

export async function seedOldXSample(apiUrl: string): Promise<SeededXRound> {
  const sample = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8')) as Sample
  const projectId = await createXProject(apiUrl, 'Exemplo X: amostra antiga sem login', SEO_DEMO_COMPETITORS)
  const roundsPath = `/projects/${projectId}/channels/x/rounds`
  const { id: roundId } = await sendJson<{ id: string }>(apiUrl, 'POST', roundsPath, {
    tool: 'claude-code',
    startedAt: sample.collectedAt,
    note: SAMPLE_NOTE,
  })

  const response = await fetch(`${apiUrl}${roundsPath}/${roundId}`)

  if (!response.ok) throw new Error(`GET ${roundsPath}/${roundId} respondeu ${response.status}: ${await response.text()}`)

  const { period } = (await response.json()) as { period: XPeriod }

  for (const account of sample.accounts) {
    const path = `${roundsPath}/${roundId}/competitors/${encodeURIComponent(account.name)}`

    await sendJson(apiUrl, 'PUT', path, buildSampleDocument(account, sample.collectedAt, period.quarters))
  }

  return { projectId, roundId }
}
