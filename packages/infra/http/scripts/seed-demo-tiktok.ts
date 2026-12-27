import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  TiktokEvidence,
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokRoundData,
} from '@domain/competitor-analysis'
import type { DemoChannelAnalysis } from './seed-demo-collection'
import { subtractDays } from './seed-demo-seo'
import { buildPagesEdgeRound, buildPagesRound, keepAnnotatedThemes } from './seed-demo-tiktok-pages'
import { sendJson } from './send-json'

export type TiktokVariant = 'complete' | 'twoRounds' | 'partial' | 'edgeCases' | 'pages' | 'pagesEdge'

const FIXTURES_DIRECTORY = fileURLToPath(new URL('./fixtures/tiktok/', import.meta.url))
const PREVIOUS_ROUND_DAYS_BEFORE = 14
const PREVIOUS_ROUND_CONCLUSIONS_COUNT = 5
const ROUND_DATE_KEYS = ['collectedAt', 'readAt']
const PARTIAL_MISSING_QUERY_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 27, 28]
const TIKTOK_ONE = 'TikTok One'
const TIKTOK_ONE_MISSING_REASON = 'sem conta de anunciante'
const PARTIAL_READINGS: TiktokRoundData['content']['readings'] = {
  [TiktokMarket.BRAZIL]: {
    suggests:
      'Os anúncios vistos partem mais da dor do que da tecnologia: 3 dos 12 abrem com uma pergunta sobre ela. O assunto que mais se repete nos anúncios é ata e resumo sem trabalho (7 de 12), e a busca por "ata de reunião" é alta e tem poucos vídeos.',
    cannotConclude:
      'Não diz qual formato rende mais: são 12 anúncios, só a demonstração chega a 5 e não há gasto, retenção nem conversão. Não há vídeos de criador nesta rodada. Também não mostra o que os concorrentes postam no próprio perfil.',
  },
  [TiktokMarket.ABROAD]: {
    suggests: 'Sem anúncios nem vídeos anotados fora do Brasil nesta rodada: não há leitura de conteúdo deste mercado.',
    cannotConclude: 'Nada sobre o que a categoria faz em vídeo fora do Brasil: não coletado.',
  },
}
const PARTIAL_FORMAT_REASONS: Record<string, string> = {
  'Demonstração na tela': 'Mostra o produto sem depender de criador.',
}
const PARTIAL_OPPORTUNITIES_CERTAINTY_REASON =
  'A dor existir não prova que falte vídeo sobre ela, e a coluna de conteúdo vem de anúncios de exemplo.'

const TLDV_PROFILE_FINDING: DemoChannelAnalysis['findings'][number] = {
  competitor: 'tl;dv',
  aspect: 'format',
  kind: 'hypothesis',
  statement: 'O site parece apontar para o próprio perfil no TikTok.',
}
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
    TLDV_PROFILE_FINDING,
    { competitor: 'Fireflies.ai', aspect: 'topic', kind: 'hypothesis', statement: 'O assunto principal parece ser humor de reunião.' },
    { competitor: 'Otter.ai', aspect: 'frequency', kind: 'hypothesis', statement: 'A publicação parece irregular.' },
  ],
}
const PAGES_ANALYSIS: DemoChannelAnalysis = {
  ...INITIAL_ANALYSIS,
  rationale:
    'Li o perfil de cinco dos seis concorrentes; o da Fathom não foi achado. A tl;dv, a Tactiq e a MeetGeek têm mais de 100 vídeos; a Fireflies e a Otter, em contas não confirmadas, têm 27 e 5.',
  bestContent: {
    ...INITIAL_ANALYSIS.bestContent,
    evidence: 'Nenhum vídeo foi visto por dentro nesta rodada: é uma aposta a testar.',
  },
  findings: [
    TLDV_PROFILE_FINDING,
    {
      competitor: 'Fireflies.ai',
      aspect: 'topic',
      kind: 'hypothesis',
      statement: 'O assunto mais comum nos 10 vídeos lidos parece ser a própria ferramenta em uso.',
    },
    {
      competitor: 'Otter.ai',
      aspect: 'frequency',
      kind: 'hypothesis',
      statement: 'A publicação parece irregular: dos 5 vídeos lidos, 3 são de dezembro de 2026 e 2 de janeiro de 2024.',
    },
  ],
}
const PAGES_EDGE_ANALYSIS: DemoChannelAnalysis = {
  ...INITIAL_ANALYSIS,
  rationale:
    'Rodada de exemplo: os perfis, as buscas, os vídeos e os anúncios do TikTok são inventados. A nota não vale como leitura do canal.',
  bestContent: {
    ...INITIAL_ANALYSIS.bestContent,
    evidence: 'Os vídeos vistos por dentro nesta rodada são de exemplo, inventados.',
  },
}
const VARIANT_ANALYSES: Partial<Record<TiktokVariant, DemoChannelAnalysis>> = {
  pages: PAGES_ANALYSIS,
  pagesEdge: PAGES_EDGE_ANALYSIS,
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

function isFromMissingQuery(evidence: TiktokEvidence): boolean {
  return evidence.origin === 'annotation' && PARTIAL_MISSING_QUERY_NUMBERS.includes(evidence.queryNumber)
}

function buildPartialContent(content: TiktokRoundData['content']): TiktokRoundData['content'] {
  const ads = content.ads.filter((ad) => !isFromMissingQuery(ad.evidence))
  const brazilThemes = content.themes[TiktokMarket.BRAZIL]

  return {
    ...content,
    ads,
    themes: {
      ...content.themes,
      [TiktokMarket.BRAZIL]: Array.isArray(brazilThemes) ? keepAnnotatedThemes(brazilThemes, ads) : brazilThemes,
    },
    readings: PARTIAL_READINGS,
  }
}

function buildPartialOpportunities(
  round: TiktokRoundData,
  content: TiktokRoundData['content'],
): TiktokRoundData['opportunities'] {
  const { opportunities } = round
  const formats = opportunities.formats
    .filter((format) => !isFromMissingQuery(format.evidence))
    .map((format) => ({ ...format, reason: PARTIAL_FORMAT_REASONS[format.title] ?? format.reason }))
  const formatTitles = new Set(formats.map((format) => format.title))
  const inspirationIds = new Set(
    [...content.ads, ...round.competitors.ads, ...content.describedVideos].map((item) => item.id),
  )
  const tests = opportunities.tests
    .filter((test) => formatTitles.has(test.formatTitle))
    .map((test) => ({ ...test, inspiredByIds: test.inspiredByIds.filter((id) => inspirationIds.has(id)) }))
    .filter((test) => test.inspiredByIds.length > 0)

  return {
    ...opportunities,
    opening: opportunities.opening && { ...opportunities.opening, certaintyReason: PARTIAL_OPPORTUNITIES_CERTAINTY_REASON },
    crossReading: opportunities.crossReading.map((row) =>
      keepAnnotatedThemes([row], content.ads.filter((ad) => ad.market === row.market))[0],
    ),
    formats,
    creatorsToContact: [],
    tests,
  }
}

function buildPartialRound(round: TiktokRoundData): TiktokRoundData {
  const content = buildPartialContent(round.content)

  return {
    ...round,
    queries: round.queries.filter((query) => !PARTIAL_MISSING_QUERY_NUMBERS.includes(query.number)),
    notCollected: [
      ...round.notCollected.filter((entry) => !entry.item.startsWith(TIKTOK_ONE)),
      { item: TIKTOK_ONE, reason: TIKTOK_ONE_MISSING_REASON },
    ],
    content,
    creators: { ...round.creators, fromTool: [], searchedWords: [], foundInBrazil: 0 },
    opportunities: buildPartialOpportunities(round, content),
  }
}

function listRounds(variant: TiktokVariant): TiktokRoundData[] {
  if (variant === 'edgeCases') return [readFixture('edge-round.json')]

  const round = readFixture('round.json')
  if (variant === 'partial') return [buildPartialRound(round)]
  if (variant === 'pages') return [buildPagesRound(round)]
  if (variant === 'pagesEdge') return [buildPagesEdgeRound(round)]
  if (variant === 'complete') return [round]

  const previous = buildPreviousRound(round)
  return [previous, reuseEvidence(round, previous)]
}

export async function saveTiktokRound(apiUrl: string, projectId: string, variant: TiktokVariant): Promise<void> {
  const { channel, ...analysis } = VARIANT_ANALYSES[variant] ?? INITIAL_ANALYSIS
  const channelPath = `/projects/${projectId}/channels/${channel}`

  await sendJson(apiUrl, 'PUT', channelPath, analysis)

  for (const round of listRounds(variant)) {
    await sendJson(apiUrl, 'POST', `${channelPath}/rounds`, round)
  }
}
