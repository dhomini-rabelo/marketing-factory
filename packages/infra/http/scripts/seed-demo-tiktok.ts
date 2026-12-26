import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { TiktokEvidenceWarning, TiktokMarket, TiktokRoundData } from '@domain/competitor-analysis'
import type { DemoChannelAnalysis } from './seed-demo-collection'
import { subtractDays } from './seed-demo-seo'
import { sendJson } from './send-json'

export type TiktokVariant = 'complete' | 'twoRounds' | 'partial' | 'edgeCases'

const FIXTURES_DIRECTORY = fileURLToPath(new URL('./fixtures/tiktok/', import.meta.url))
const PREVIOUS_ROUND_DAYS_BEFORE = 14
const PREVIOUS_ROUND_CONCLUSIONS_COUNT = 5
const ROUND_DATE_KEYS = ['collectedAt', 'readAt']
const PARTIAL_MISSING_QUERY_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 27, 28]
const TIKTOK_ONE = 'TikTok One'
const TIKTOK_ONE_MISSING_REASON = 'sem conta de anunciante'

const INITIAL_ANALYSIS: DemoChannelAnalysis = {
  channel: 'tiktok',
  score: 4,
  rationale:
    'Poucos concorrentes mantêm perfil ativo, e a leitura pública mostrou pouco. O canal parece aberto para quem publicar com frequência sobre a dor de registrar reuniões.',
  bestContent: {
    type: 'Demonstração curta com a tela do produto',
    evidence: 'Os vídeos que a busca mostrou são recortes de tela com legenda grande.',
    basis: 'hypothesis',
  },
  findings: [
    {
      competitor: 'tl;dv',
      aspect: 'format',
      kind: 'fact',
      statement: 'O site publica um link para o próprio perfil no TikTok.',
      url: 'https://example.com/tldv/tiktok',
      excerpt: 'Siga no TikTok',
      tool: 'busca',
    },
    { competitor: 'Fireflies.ai', aspect: 'topic', kind: 'hypothesis', statement: 'O assunto principal parece ser humor de reunião.' },
    { competitor: 'Otter.ai', aspect: 'frequency', kind: 'hypothesis', statement: 'A publicação parece irregular.' },
  ],
}

function readFixture(fileName: string): TiktokRoundData {
  return JSON.parse(readFileSync(`${FIXTURES_DIRECTORY}${fileName}`, 'utf8')) as TiktokRoundData
}

function shiftRoundDates(round: TiktokRoundData, days: number): TiktokRoundData {
  return JSON.parse(JSON.stringify(round), (key, value) =>
    ROUND_DATE_KEYS.includes(key) ? subtractDays(value, days) : value,
  ) as TiktokRoundData
}

function buildPreviousRound(round: TiktokRoundData): TiktokRoundData {
  const previous = shiftRoundDates(round, PREVIOUS_ROUND_DAYS_BEFORE)
  const conclusions = previous.summary.conclusions.slice(0, PREVIOUS_ROUND_CONCLUSIONS_COUNT)
  const keptIds = conclusions.map((conclusion) => conclusion.id)
  const keepConclusion = <Suggestion extends { conclusionId: string }>(suggestion: Suggestion) =>
    keptIds.includes(suggestion.conclusionId) ? suggestion : { ...suggestion, conclusionId: keptIds[0] }

  return {
    ...previous,
    summary: { ...previous.summary, conclusions },
    opportunities: {
      ...previous.opportunities,
      formats: previous.opportunities.formats.map(keepConclusion),
      creatorsToContact: previous.opportunities.creatorsToContact.map(keepConclusion),
    },
  }
}

function reuseEvidence(round: TiktokRoundData, previous: TiktokRoundData): TiktokRoundData {
  const [conclusion, ...otherConclusions] = round.summary.conclusions
  const reusedIndex = conclusion.evidences.findIndex((evidence) => evidence.origin === 'web')
  const evidences = conclusion.evidences.map((evidence, index) => {
    const previousEvidence = previous.summary.conclusions[0].evidences[index]
    if (index !== reusedIndex || previousEvidence.origin !== 'web') return evidence

    return { ...previousEvidence, warnings: [...previousEvidence.warnings, TiktokEvidenceWarning.REUSED] }
  })

  return { ...round, summary: { ...round.summary, conclusions: [{ ...conclusion, evidences }, ...otherConclusions] } }
}

function buildPartialRound(round: TiktokRoundData): TiktokRoundData {
  const { content, creators, opportunities } = round
  const ads = content.ads.filter((ad) => ad.market !== TiktokMarket.ABROAD)
  const inspirationIds = new Set(
    [...ads, ...round.competitors.ads, ...content.describedVideos].map((item) => item.id),
  )
  const tests = opportunities.tests
    .map((test) => ({ ...test, inspiredByIds: test.inspiredByIds.filter((id) => inspirationIds.has(id)) }))
    .filter((test) => test.inspiredByIds.length > 0)

  return {
    ...round,
    queries: round.queries.filter((query) => !PARTIAL_MISSING_QUERY_NUMBERS.includes(query.number)),
    notCollected: [
      ...round.notCollected.filter((entry) => !entry.item.startsWith(TIKTOK_ONE)),
      { item: TIKTOK_ONE, reason: TIKTOK_ONE_MISSING_REASON },
    ],
    content: { ...content, ads },
    creators: { ...creators, fromTool: [] },
    opportunities: {
      ...opportunities,
      crossReading: opportunities.crossReading.map((row) =>
        row.market === TiktokMarket.ABROAD ? { ...row, contentTheme: null } : row,
      ),
      creatorsToContact: [],
      tests,
    },
  }
}

function listRounds(variant: TiktokVariant): TiktokRoundData[] {
  if (variant === 'edgeCases') return [readFixture('edge-round.json')]

  const round = readFixture('round.json')
  if (variant === 'partial') return [buildPartialRound(round)]
  if (variant === 'complete') return [round]

  const previous = buildPreviousRound(round)
  return [previous, reuseEvidence(round, previous)]
}

export async function saveTiktokRound(apiUrl: string, projectId: string, variant: TiktokVariant): Promise<void> {
  const { channel, ...analysis } = INITIAL_ANALYSIS
  const channelPath = `/projects/${projectId}/channels/${channel}`

  await sendJson(apiUrl, 'PUT', channelPath, analysis)

  for (const round of listRounds(variant)) {
    await sendJson(apiUrl, 'POST', `${channelPath}/rounds`, round)
  }
}
