import type { XDemoCompetitorDocument } from './competitor'
import type { XDemoMention } from './mentions'
import type { XDemoPost } from './posts'
import { addDays, EXAMPLE_NOTE, toBrand } from './shared'

const SEARCH_POSTS = 2
// O fixado do dado real tem anos: fica fora da conta dos 12 meses, e a conta sobra com 2 publicações.
const PINNED_EXTRA_AGE_DAYS = 4 * 365
const POSTS_SEEN = 94
const REPLIES_READ = 3

const MENTION_SIGNAL_KINDS = [
  { stance: 'criticism', kinds: [...Array(6).fill('complaint'), 'objection'] },
  { stance: 'comparison', kinds: [...Array(7).fill('objection'), ...Array(2).fill('praise')] },
  { stance: 'praise', kinds: Array(5).fill('praise') },
  { stance: 'neutral', kinds: ['question', 'question', 'request', 'praise'] },
] as const

const SIGNAL_TOPICS: Record<string, string> = {
  complaint: 'Suporte e acesso à conta',
  objection: 'Preço e limite do plano grátis',
  praise: 'Qualidade da transcrição',
  question: 'Idioma português',
  request: 'Integração com CRM',
}

const REPLY_SIGNALS = [
  { kind: 'praise', quote: 'Adorei a resposta rápida de vocês.', brandReplied: true },
  { kind: 'praise', quote: 'O resumo ficou muito bom.', brandReplied: false },
  { kind: 'request', quote: 'Queria que preenchesse o funil sozinho.', brandReplied: false },
]

const MENTION_SEARCH_RESULTS = [
  { resultsRead: 19, valid: 18 },
  { resultsRead: 18, valid: 16 },
  { resultsRead: 2, valid: 2 },
]

const MISSING = [
  'stages.people',
  'recent.posts',
  'searchCheck',
  'posts.video',
  'positioning.audience',
  'positioning.difference',
  'posts[pinned].metrics.views',
]

function toOldPost(post: XDemoPost, opened: boolean) {
  const { isReply: _isReply, replyTo: _replyTo, ...old } = post as XDemoPost & { replyTo?: unknown }

  if (opened) return { ...old, opened, repliesRead: REPLIES_READ }

  return {
    ...old,
    opened,
    repliesRead: 0,
    textPt: null,
    imageText: null,
    structure: null,
    promise: null,
    whyItWorked: null,
    video: null,
    metrics: { ...old.metrics, views: 0 },
  }
}

function pickOldPosts(document: XDemoCompetitorDocument) {
  const pinned = document.posts.find((post) => post.source === 'pinned')!
  const searched = document.posts
    .filter((post) => post.source === 'search' && post.format !== 'video' && post.publishedAt < document.recent.start)
    .sort((left, right) => right.metrics.likes - left.metrics.likes)
    .slice(0, SEARCH_POSTS)

  const oldPinned = { ...pinned, publishedAt: addDays(pinned.publishedAt, -PINNED_EXTRA_AGE_DAYS) }

  return [toOldPost(oldPinned, false), ...searched.map((post) => toOldPost(post, true))]
}

function toOldMention(mention: XDemoMention) {
  const { url, publishedAt, text, textPt, language, stance, rivals, metrics, metricsApproximate } = mention

  return { url, publishedAt, text, textPt, language, stance, rivals, metrics, metricsApproximate }
}

function buildOldSignals(mentions: XDemoMention[], repliedPost: { url: string; publishedAt: string }) {
  const fromMentions = MENTION_SIGNAL_KINDS.flatMap(({ stance, kinds }) => {
    const sameStance = mentions.filter((mention) => mention.stance === stance)

    return kinds.map((kind, index) => ({ kind, mention: sameStance[index] }))
  }).map(({ kind, mention }) => ({
    origin: 'mention',
    kind,
    topic: SIGNAL_TOPICS[kind],
    quote: mention.text,
    quotePt: mention.textPt,
    language: mention.language,
    date: mention.publishedAt,
    sourceUrl: mention.url,
    brandReplied: null,
  }))
  const fromReplies = REPLY_SIGNALS.map((signal) => ({
    ...signal,
    origin: 'reply',
    topic: SIGNAL_TOPICS[signal.kind],
    quotePt: null,
    language: 'pt',
    date: repliedPost.publishedAt,
    sourceUrl: repliedPost.url,
  }))

  return [...fromReplies, ...fromMentions].map((signal, index) => ({ id: `s${index + 1}`, ...signal }))
}

function buildOldCoverage(document: XDemoCompetitorDocument, posts: { source: string; publishedAt: string }[]) {
  return document.coverage.map((quarter) => {
    const found = posts.filter(
      (post) => post.source === 'search' && post.publishedAt >= quarter.start && post.publishedAt <= quarter.end,
    ).length

    return { ...quarter, resultsRead: found, valid: found, status: found > 0 ? 'done' : 'confirmed_empty' }
  })
}

function buildOldMentionSearches(handle: string, brand: string) {
  const queries = [
    `"@${handle}" -from:${handle} -is:retweet`,
    `"${brand}" -from:${handle} -is:retweet`,
    `"${brand}" (vs OR alternative OR alternativa) -from:${handle} -is:retweet`,
  ]

  return queries.map((query, index) => ({ query, status: 'done', ...MENTION_SEARCH_RESULTS[index] }))
}

export function buildPartialCompetitorDocument(document: XDemoCompetitorDocument) {
  const { handle, url: profileUrl, displayName } = document.profile
  const posts = pickOldPosts(document)
  const brand = toBrand(displayName)
  const usedThemes = new Set(posts.map((post) => post.theme))
  const themes = [...document.themes]
    .sort((left, right) => Number(usedThemes.has(right.name)) - Number(usedThemes.has(left.name)))
    .slice(0, 4)
  const claims = [
    `A conta da ${brand} não publicou nada nos últimos 90 dias.`,
    'As menções de terceiros comparam a ferramenta com os concorrentes e falam do preço.',
    'O post fixado é antigo e continua sendo a porta de entrada da conta.',
    'As reclamações de terceiros são sobre suporte e acesso à conta.',
  ]

  return {
    collectedAt: document.collectedAt,
    status: 'partial',
    profile: document.profile,
    period: document.period,
    stages: { recent: 'done', best: 'done', inside: 'done', conversations: 'done', mentions: 'done', people: 'not_started' },
    recent: { ...document.recent, oldestPostRead: null },
    coverage: buildOldCoverage(document, posts),
    searchCheck: { status: 'not_possible', expected: 0, found: 0 },
    themes,
    posts,
    signals: buildOldSignals(document.mentions, posts[1]),
    mentions: document.mentions.map(toOldMention),
    mentionSearches: buildOldMentionSearches(handle, brand),
    positioning: {
      promise: { text: 'Bio: recuperar o conteúdo das reuniões em minutos.', evidenceUrls: [profileUrl] },
      audience: null,
      proof: { text: 'O post fixado mostra o lançamento do produto.', evidenceUrls: [posts[0].url] },
      difference: null,
    },
    summary: claims.map((claim, index) => ({
      claim,
      evidenceUrls: [posts[index % posts.length].url],
      useForUs: 'Exemplo de campo antigo, que a tela não mostra.',
    })),
    representatives: [],
    representativeSearch: { queries: [], profilesOpened: 0 },
    limits: {
      postsSeen: POSTS_SEEN,
      notes: EXAMPLE_NOTE,
      missing: MISSING.map((field) => ({ field, reason: 'Exemplo de limite: coleta interrompida antes de completar.' })),
    },
  }
}
