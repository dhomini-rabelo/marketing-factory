import type { XDemoCompany } from './companies'
import { buildCompanyPosts, XDemoPost, X_DEMO_THEMES } from './posts'
import { addDays, buildMetrics, buildPostId, buildThirdPartyUrl, EXAMPLE_NOTE, toDate, XPeriod } from './shared'

const RECENT_DAYS = 90
const RESULTS_READ_BY_QUARTER = 15
const VALID_BY_QUARTER = 5
const MENTION_GROUP = 20
const PERSON_POST_GROUP = 40
const MENTION_AGE_STEP_DAYS = 47
const FOUNDER_LIKES_RATIO = 0.6

const REPLY_SIGNALS = [
  { kind: 'question', topic: 'Idioma português', quote: 'Funciona em reunião em português?', brandReplied: true },
  { kind: 'complaint', topic: 'Bot na chamada', quote: 'O cliente estranhou um robô entrando na sala.', brandReplied: false },
  { kind: 'objection', topic: 'Preço', quote: 'Por usuário fica caro para um time pequeno.', brandReplied: true },
  { kind: 'request', topic: 'Integração com CRM', quote: 'Queria que preenchesse o funil sozinho.', brandReplied: false },
  { kind: 'praise', topic: 'Qualidade da transcrição', quote: 'Pegou até o nome do projeto certo.', brandReplied: true },
  { kind: 'question', topic: 'Privacidade e consentimento', quote: 'Onde fica guardada a gravação?', brandReplied: false },
]

const MENTIONS = [
  { stance: 'praise', text: 'Testei hoje e o resumo saiu melhor que o meu.' },
  { stance: 'criticism', text: 'A transcrição errou metade dos nomes da reunião.' },
  { stance: 'comparison', text: 'Comparei dois gravadores: um resume melhor, o outro integra melhor.' },
  { stance: 'neutral', text: 'Entrou um gravador de reunião na call de hoje.' },
  { stance: 'comparison', text: 'Alguém usa uma alternativa mais barata?' },
  { stance: 'praise', text: 'Voltei numa decisão de semana passada em dois cliques.' },
]

const MENTION_SIGNALS = [
  { mentionIndex: 1, kind: 'complaint', topic: 'Qualidade da transcrição', quote: 'A transcrição errou metade dos nomes.' },
  { mentionIndex: 4, kind: 'request', topic: 'Preço', quote: 'Alguém usa uma alternativa mais barata?' },
]

type CompetitorInput = {
  company: XDemoCompany
  companyIndex: number
  period: XPeriod
  collectedAt: string
  rivals: string[]
  strength: number
}

function buildMentions({ company, companyIndex, collectedAt, rivals }: CompetitorInput) {
  const today = toDate(collectedAt)

  return MENTIONS.map((mention, index) => {
    const likes = Math.round(company.baseLikes / (index + 1)) + 1

    return {
      url: buildThirdPartyUrl(buildPostId(MENTION_GROUP + companyIndex, index + 1)),
      publishedAt: addDays(today, -(index + 1) * MENTION_AGE_STEP_DAYS),
      text: `${company.name}: ${mention.text}`,
      textPt: null,
      language: 'pt',
      stance: mention.stance,
      rivals: mention.stance === 'comparison' ? [rivals[index % rivals.length]] : [],
      speaker: { interest: 'none_declared', relation: 'customer', evidence: null },
      brandResponse: { status: 'none_public', by: null, date: null, url: null, text: null, textPt: null },
      metrics: buildMetrics(likes),
      metricsApproximate: false,
    }
  })
}

function buildSignals(companyIndex: number, posts: XDemoPost[], mentions: { url: string; publishedAt: string }[]) {
  const openedPosts = posts.filter((post) => post.opened).sort((left, right) => right.metrics.likes - left.metrics.likes)
  const fromReplies = REPLY_SIGNALS.map((signal, index) => ({
    ...signal,
    id: `c${companyIndex + 1}-r${index + 1}`,
    origin: 'reply',
    quotePt: null,
    language: 'pt',
    date: openedPosts[index].publishedAt,
    sourceUrl: openedPosts[index].url,
  }))
  const fromMentions = MENTION_SIGNALS.map(({ mentionIndex, ...signal }, index) => ({
    ...signal,
    id: `c${companyIndex + 1}-m${index + 1}`,
    origin: 'mention',
    quotePt: null,
    language: 'pt',
    date: mentions[mentionIndex].publishedAt,
    sourceUrl: mentions[mentionIndex].url,
    brandReplied: null,
  }))

  return [...fromReplies, ...fromMentions]
}

function buildRepresentatives({ company, companyIndex, period, collectedAt }: CompetitorInput) {
  const today = toDate(collectedAt)
  const slug = company.handle.replace('ex_', '')

  return Array.from({ length: company.representativesCount }, (_, index) => {
    const handle = `ex_${slug}_p${index + 1}`
    const evidenceType = ['bio', 'affiliate_badge', 'company_post'][index % 3]
    const posts = Array.from({ length: 1 + (index % 3) }, (_unused, postIndex) => {
      const likes = Math.round((company.baseLikes * FOUNDER_LIKES_RATIO * (3 - postIndex)) / (index + 1)) + 2

      return {
        url: `https://x.com/${handle}/status/${buildPostId(PERSON_POST_GROUP + companyIndex, index * 10 + postIndex + 1)}`,
        publishedAt: addDays(today, -(20 + index * 9 + postIndex * 70)),
        text: 'O que aprendemos ouvindo quem passa o dia em reunião.',
        textTruncated: false,
        format: 'text',
        metrics: buildMetrics(likes),
        metricsApproximate: false,
        source: 'recent',
        about: 'product',
      }
    })

    return {
      handle,
      name: `Pessoa de exemplo ${index + 1}`,
      url: `https://x.com/${handle}`,
      role: index === 0 ? 'Fundadora' : 'Marketing',
      followers: Math.round(company.followers / (index + 3)),
      followersApproximate: false,
      mainTopic: index === 0 ? 'Bastidores do produto' : 'Vendas e reuniões',
      evidenceType,
      evidence: `Vínculo de exemplo com ${company.name}`,
      evidenceUrl: evidenceType === 'company_post' ? posts[0].url : null,
      foundVia: ['read_posts', 'affiliates', 'people_search'][index % 3],
      roleType: index === 0 ? 'founder' : 'marketing',
      reading: { start: period.start, end: today, originalsRead: posts.length, reachedLimit: false, isContinuous: true },
      posts,
    }
  })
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

export function buildCompetitorDocument(input: CompetitorInput) {
  const { company, companyIndex, period, collectedAt, rivals, strength } = input
  const today = toDate(collectedAt)
  const recentStart = addDays(today, -RECENT_DAYS)
  const posts = buildCompanyPosts({ company, companyIndex, period, today, rivals, strength })
  const mentions = buildMentions(input)
  const topPosts = [...posts].sort((left, right) => right.metrics.likes - left.metrics.likes)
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
    signals: buildSignals(companyIndex, posts, mentions),
    mentions,
    mentionSearches: [`@${company.handle}`, `"${company.name}" reunião`, `"${company.name}" (vs OR alternativa)`].map(
      (query) => ({ query, status: 'done', resultsRead: 20, valid: 2 }),
    ),
    brandReplySearch: { query: `from:${company.handle} filter:replies`, status: 'done', resultsRead: 15, valid: 0 },
    positioning: {
      promise: claim('Sair da reunião com o resumo pronto', 0),
      audience: claim('Times de vendas e de produto', 1),
      proof: claim('Mostra a tela do resultado em vídeo curto', 2),
      difference: claim('Fala de privacidade e de integração juntas', 3),
    },
    summary: [
      { claim: 'O vídeo curto de demonstração puxa mais reação que o anúncio em texto.', useForUs: 'Abrir pela tela do resultado.' },
      { claim: 'O melhor post do ano tem cinco meses e continua sendo a referência da conta.', useForUs: 'Repetir o formato a cada trimestre.' },
      { claim: 'Humor de reunião abre conversa, sem link.', useForUs: 'Alternar humor e demonstração.' },
      { claim: 'Preço e idioma aparecem nas respostas.', useForUs: 'Responder isso antes de perguntarem.' },
    ].map((item, index) => ({ ...item, evidenceUrls: [topPosts[index].url] })),
    representatives: buildRepresentatives(input),
    representativeSearch: { queries: [`@${company.handle}`, `"${company.name}" founder`], profilesOpened: company.representativesCount + 2 },
    limits: { postsSeen: 280, notes: EXAMPLE_NOTE, missing: [{ field: 'metrics.bookmarks', reason: 'Exemplo de limite: nem todo post mostra os salvos.' }] },
  }
}

export type XDemoCompetitorDocument = ReturnType<typeof buildCompetitorDocument>
