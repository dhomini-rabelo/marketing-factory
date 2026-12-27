import type { XDemoCompany } from './companies'
import { buildEvents, buildEventIds } from './events'
import { buildBrandReplySearch, buildMentions, buildMentionSearches, XDemoMention } from './mentions'
import { buildPersonHandle, buildRepresentatives, XDemoRepresentative } from './people'
import { buildCompanyPosts, XDemoPost, X_DEMO_THEMES } from './posts'
import {
  addDays,
  buildPostId,
  buildThirdPartyUrl,
  EXAMPLE_NOTE,
  toBrand,
  toDate,
  XPeriod,
} from './shared'

const RECENT_DAYS = 90
const RESULTS_READ_BY_QUARTER = 15
const VALID_BY_QUARTER = 5
const REPLY_ITEM_GROUP = 35
const FAILED_SEARCH_COMPANY = 2
const SILENT_COMPANY = 5

const REPLY_SIGNALS = [
  { kind: 'question', topic: 'Idioma português', quote: 'Funciona em reunião em português?', brandReplied: true },
  { kind: 'complaint', topic: 'Bot na chamada', quote: 'O cliente estranhou um robô entrando na sala.', brandReplied: false },
  { kind: 'objection', topic: 'Preço', quote: 'Por usuário fica caro para um time pequeno.', brandReplied: true },
  { kind: 'request', topic: 'Integração com CRM', quote: 'Queria que preenchesse o funil sozinho.', brandReplied: false },
  { kind: 'praise', topic: 'Qualidade da transcrição', quote: 'Pegou até o nome do projeto certo.', brandReplied: true },
  { kind: 'question', topic: 'Privacidade e consentimento', quote: 'Onde fica guardada a gravação?', brandReplied: false },
]

const MENTION_SIGNALS = [
  { stance: 'criticism', kind: 'complaint', topic: 'Qualidade da transcrição' },
  { stance: 'comparison', kind: 'request', topic: 'Preço' },
  { stance: 'praise', kind: 'praise', topic: 'Qualidade da transcrição' },
  { stance: 'neutral', kind: 'question', topic: 'Privacidade e consentimento' },
]

const PROMISES = [
  'Sair da reunião com o resumo pronto',
  'Nenhuma tarefa esquecida depois da chamada',
  'Toda conversa com cliente vira registro',
]

const SUMMARIES = [
  'O vídeo curto de demonstração puxa mais reação que o anúncio em texto.',
  'O melhor post do ano tem cinco meses e continua sendo a referência da conta.',
  'Humor de reunião abre conversa, sem link.',
  'Preço e idioma aparecem nas respostas.',
]

type CompetitorInput = {
  company: XDemoCompany
  companyIndex: number
  period: XPeriod
  collectedAt: string
  rivals: string[]
  strength: number
}

function buildSignals(
  companyIndex: number,
  posts: XDemoPost[],
  mentions: XDemoMention[],
  representatives: XDemoRepresentative[],
) {
  const openedPosts = posts.filter((post) => post.opened).sort((left, right) => right.metrics.likes - left.metrics.likes)
  const itemUrl = (sequence: number) => buildThirdPartyUrl(buildPostId(REPLY_ITEM_GROUP + companyIndex, sequence))
  const fromReplies = REPLY_SIGNALS.map((signal, index) => ({
    ...signal,
    id: `c${companyIndex + 1}-r${index + 1}`,
    origin: 'reply',
    quotePt: null,
    language: 'pt',
    date: openedPosts[index].publishedAt,
    sourceUrl: openedPosts[index].url,
    itemUrl: itemUrl(index + 1),
  }))
  const fromMentions = MENTION_SIGNALS.flatMap(({ stance, ...signal }, index) => {
    const mention = mentions.find((candidate) => candidate.stance === stance)

    if (!mention) return []
    return [{
      ...signal,
      id: `c${companyIndex + 1}-m${index + 1}`,
      origin: 'mention',
      quote: mention.textPt ?? mention.text,
      quotePt: null,
      language: 'pt',
      date: mention.publishedAt,
      sourceUrl: mention.url,
      itemUrl: null,
      brandReplied: null,
    }]
  })
  const fromPeople = representatives
    .flatMap((person) => person.posts.filter((post) => post.opened))
    .slice(0, 2)
    .map((post, index) => ({
      id: `c${companyIndex + 1}-p${index + 1}`,
      kind: 'question',
      topic: 'Idioma português',
      quote: 'Vocês vão ter suporte em português também?',
      origin: 'reply',
      quotePt: null,
      language: 'pt',
      date: post.publishedAt,
      sourceUrl: post.url,
      itemUrl: itemUrl(20 + index),
      brandReplied: null,
    }))

  return [...fromReplies, ...fromMentions, ...fromPeople]
}

function buildProfile(company: XDemoCompany, strength: number) {
  return {
    status: 'found',
    handle: company.handle,
    url: `https://x.com/${company.handle}`,
    handleSource: 'official_site',
    handleEvidence: 'Link no rodapé do site de exemplo',
    displayName: company.name,
    bio: 'Conta fictícia de exemplo: reuniões gravadas e resumidas.',
    website: company.url,
    joinedAt: '2020-05',
    followers: Math.round(company.followers * strength),
    following: 180,
    totalPosts: 1460,
    countsApproximate: true,
    verification: company.followers > 5000 ? 'gold' : 'none',
  }
}

function buildLimits(companyIndex: number) {
  const missing = [{ field: 'metrics.bookmarks', reason: 'Exemplo de limite: nem todo post mostra os salvos.' }]

  if (companyIndex === FAILED_SEARCH_COMPANY) {
    missing.push({ field: 'mentionSearches', reason: 'Exemplo de limite: a busca de troca de ferramenta não funcionou.' })
  }
  return { postsSeen: 280, notes: EXAMPLE_NOTE, missing }
}

function markFailedSearch<Search extends { purpose: string }>(companyIndex: number, searches: Search[]) {
  if (companyIndex !== FAILED_SEARCH_COMPANY) return searches

  return searches.map((search) =>
    search.purpose === 'switch'
      ? { ...search, resultsRead: 0, valid: 0, reachedLimit: false, outcome: 'operator_failed' }
      : search,
  )
}

export function buildCompetitorDocument(input: CompetitorInput) {
  const { company, companyIndex, period, collectedAt, rivals, strength } = input
  const today = toDate(collectedAt)
  const recentStart = addDays(today, -RECENT_DAYS)
  const posts = buildCompanyPosts({ company, companyIndex, period, today, rivals, strength })
  const representatives = buildRepresentatives({ company, companyIndex, period, today })
  const mentionsInput = {
    company,
    companyIndex,
    rivals,
    today,
    period,
    eventIds: buildEventIds(companyIndex),
    replierHandle: representatives.length > 0 ? buildPersonHandle(company, 0) : null,
  }
  const mentions = buildMentions(mentionsInput)
  const topPosts = posts
    .filter((post) => !post.isReply)
    .sort((left, right) => right.metrics.likes - left.metrics.likes)
  const claim = (text: string, index: number) => ({ text, evidenceUrls: [topPosts[index].url] })

  return {
    collectedAt,
    status: 'complete',
    profile: buildProfile(company, strength),
    period: { start: period.start, end: period.end },
    stages: { recent: 'done', best: 'done', inside: 'done', conversations: 'done', mentions: 'done', reputation: 'done', people: 'done' },
    recent: { start: recentStart, end: today, oldestPostRead: recentStart, reachedLimit: false, wasInterrupted: false, isContinuous: true },
    coverage: period.quarters.map(({ quarter, start, end }) => ({
      quarter,
      start,
      end,
      query: `from:${company.handle} since:${start} until:${addDays(end, 1)}`,
      method: 'top_tab',
      resultsRead: RESULTS_READ_BY_QUARTER,
      valid: VALID_BY_QUARTER,
      status: 'done',
      reachedLimit: false,
    })),
    searchCheck: { status: 'passed', expected: 3, found: 3 },
    themes: X_DEMO_THEMES,
    posts,
    signals: buildSignals(companyIndex, posts, mentions, representatives),
    mentions,
    mentionSearches: markFailedSearch(companyIndex, buildMentionSearches(mentionsInput)),
    brandReplySearch: buildBrandReplySearch(mentionsInput),
    events: companyIndex === SILENT_COMPANY ? [] : buildEvents({ companyIndex, today, posts, mentions, representatives }),
    positioning: {
      promise: claim(PROMISES[companyIndex % PROMISES.length], 0),
      audience: claim('Times de vendas e de produto', 1),
      proof: claim('Mostra a tela do resultado em vídeo curto', 2),
      difference: claim(`A ${toBrand(company.name)} fala de privacidade e de integração juntas`, 3),
    },
    summary: SUMMARIES.map((text, index) => ({ claim: text, evidenceUrls: [topPosts[index].url] })),
    representatives,
    representativeSearch: {
      queries: [`@${company.handle}`, `"${toBrand(company.name)}" founder`, `"${toBrand(company.name)}" CEO`],
      profilesOpened: company.representativesCount + 2,
    },
    limits: buildLimits(companyIndex),
  }
}

export type XDemoCompetitorDocument = ReturnType<typeof buildCompetitorDocument>
