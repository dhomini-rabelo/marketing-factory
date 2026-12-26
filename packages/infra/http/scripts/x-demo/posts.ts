import type { XDemoCompany } from './companies'
import {
  addDays,
  buildMetrics,
  buildPostId,
  buildThirdPartyUrl,
  buildVideoAnalysis,
  isApproximate,
  XPeriod,
} from './shared'

const OPENED_POSTS = 18
const POSTS_WITH_DEEP_REPLIES = 8
const DEEP_REPLIES_READ = 9
const SHALLOW_REPLIES_READ = 2
const RECENT_POSTS = 20
const RECENT_FIRST_AGE_DAYS = 2
const RECENT_STEP_DAYS = 4
const STRONGEST_AGE_DAYS = 150
const STRONGEST_MULTIPLIER = 22
const SEARCH_OFFSETS_DAYS = [6, 19, 33, 47, 61]
const SEARCH_MULTIPLIERS = [3.4, 2.6, 2.1, 1.8, 1.5]
const RECENT_MULTIPLIERS = [1, 0.6, 1.4, 0.5, 2.2, 0.8, 1.1, 0.4, 1.7, 0.9]
const THREAD_LENGTH = 5
const VIDEO_SECONDS = 42
const PINNED_AGE_DAYS = 120
const ASKED_GROUP = 30
const REPLY_SEQUENCE = 600
const REPLY_STEP_DAYS = 27
const REPLY_LIKES_RATIO = 0.2

export const X_DEMO_THEMES = [
  { name: 'Resumo automático', description: 'O resumo pronto ao fim da reunião' },
  { name: 'Vendas', description: 'Uso em chamadas comerciais e no CRM' },
  { name: 'Integrações', description: 'Conexão com as ferramentas do time' },
  { name: 'Humor de reunião', description: 'Situações de reunião que todo mundo reconhece' },
  { name: 'Privacidade', description: 'Consentimento e cuidado com a gravação' },
  { name: 'Bastidores da empresa', description: 'Decisões, falhas e contratações contadas por quem trabalha lá' },
]

const ANSWERED = [
  { theme: 'Integrações', asked: 'Is there an API?', askedPt: 'Tem API?', language: 'en', text: 'Yes. The public API is on every paid plan.' },
  { theme: 'Resumo automático', asked: 'Funciona com reunião em português?', askedPt: null, language: 'pt', text: 'Funciona. O resumo também sai em português.' },
  { theme: 'Privacidade', asked: 'Onde ficam as gravações?', askedPt: null, language: 'pt', text: 'Ficam na sua conta e dá para apagar a qualquer momento.' },
  { theme: 'Vendas', asked: 'Does it fill the CRM by itself?', askedPt: 'Ele preenche o CRM sozinho?', language: 'en', text: 'It drafts the fields and you approve before saving.' },
  { theme: 'Vendas', asked: 'Tem plano para time pequeno?', askedPt: null, language: 'pt', text: 'Tem, a partir de três pessoas.' },
]

const TEMPLATES = [
  { theme: 'Resumo automático', format: 'video', opening: 'demo', ctaType: 'trial', language: 'en', text: 'Watch the summary land before you close the call.', textPt: 'Veja o resumo chegar antes de você fechar a chamada.' },
  { theme: 'Vendas', format: 'image', opening: 'number', ctaType: 'guide', language: 'en', text: '7 questions that decide a sales call, in one page.', textPt: '7 perguntas que decidem uma chamada de vendas, em uma página.' },
  { theme: 'Integrações', format: 'text', opening: 'announcement', ctaType: 'none', language: 'en', text: 'New: your notes now reach the CRM on their own.', textPt: 'Novidade: suas notas agora chegam sozinhas ao CRM.' },
  { theme: 'Humor de reunião', format: 'gif', opening: 'situation', ctaType: 'reply', language: 'pt', text: 'Quando a reunião de 15 minutos faz aniversário. Qual foi a sua mais longa?', textPt: null },
  { theme: 'Humor de reunião', format: 'text', opening: 'question', ctaType: 'reply', language: 'pt', text: 'Quem aqui já saiu de uma reunião sem saber o que ficou decidido?', textPt: null },
  { theme: 'Vendas', format: 'text', opening: 'opinion', ctaType: 'demo_request', language: 'en', text: 'Unpopular opinion: nobody should take notes during a discovery call. A thread.', textPt: 'Opinião impopular: ninguém deveria anotar durante uma chamada de descoberta. Um fio.' },
  { theme: 'Resumo automático', format: 'poll', opening: 'question', ctaType: 'reply', language: 'en', text: 'What do you do with meeting notes after the call?', textPt: 'O que você faz com as notas depois da chamada?' },
  { theme: 'Integrações', format: 'video', opening: 'demo', ctaType: 'trial', language: 'pt', text: 'Do fim da chamada à tarefa criada, sem copiar e colar.', textPt: null },
  { theme: 'Privacidade', format: 'article', opening: 'other', ctaType: 'other', language: 'pt', text: 'Gravar reunião pede aviso. Escrevemos como a gente faz.', textPt: null },
]

const LINK_DESTINATIONS: Record<string, { destination: string; offer: string }> = {
  trial: { destination: 'trial', offer: 'Teste grátis de 14 dias' },
  guide: { destination: 'guide', offer: 'Guia em uma página' },
  demo_request: { destination: 'demo_request', offer: 'Demonstração de 20 minutos' },
}

type PostPlan = {
  publishedAt: string
  source: 'recent' | 'search' | 'pinned'
  likes: number
  templateIndex: number
}

type CompanyPostsInput = {
  company: XDemoCompany
  companyIndex: number
  period: XPeriod
  today: string
  rivals: string[]
  strength: number
}

function planPosts({ company, period, today, strength }: CompanyPostsInput): PostPlan[] {
  const base = company.baseLikes * strength
  const strongestOn = addDays(today, -STRONGEST_AGE_DAYS)
  const recent = Array.from({ length: RECENT_POSTS }, (_, index): PostPlan => ({
    publishedAt: addDays(today, -(RECENT_FIRST_AGE_DAYS + index * RECENT_STEP_DAYS)),
    source: 'recent',
    likes: Math.round(base * RECENT_MULTIPLIERS[index % RECENT_MULTIPLIERS.length]),
    templateIndex: index,
  }))
  const search = period.quarters.flatMap(({ quarter, start }) =>
    SEARCH_OFFSETS_DAYS.map((offset, index): PostPlan => ({
      publishedAt: addDays(start, offset),
      source: 'search',
      likes: Math.round(base * SEARCH_MULTIPLIERS[index] * (1 + quarter / 10)),
      templateIndex: quarter + index * 2,
    })),
  )

  return [
    ...recent,
    ...search.slice(0, -1),
    { publishedAt: strongestOn, source: 'search', likes: Math.round(base * STRONGEST_MULTIPLIER), templateIndex: 0 },
    { publishedAt: addDays(today, -PINNED_AGE_DAYS), source: 'pinned', likes: Math.round(base * 1.2), templateIndex: 7 },
  ]
}

function rankByLikes(plans: PostPlan[]): number[] {
  return plans
    .map((plan, index) => ({ index, likes: plan.likes }))
    .sort((left, right) => right.likes - left.likes)
    .map(({ index }) => index)
}

function buildReplyPosts({ company, companyIndex, today, strength }: CompanyPostsInput) {
  return ANSWERED.map((answered, index) => {
    const likes = Math.round(company.baseLikes * strength * REPLY_LIKES_RATIO) + index + 1
    const publishedAt = addDays(today, -(7 + index * REPLY_STEP_DAYS))

    return {
      url: `https://x.com/${company.handle}/status/${buildPostId(companyIndex, REPLY_SEQUENCE + index)}`,
      publishedAt,
      source: 'reply' as const,
      text: answered.text,
      textPt: null,
      textTruncated: false,
      language: answered.language,
      format: 'text',
      isThread: false,
      threadLength: null,
      videoDurationSeconds: null,
      theme: answered.theme,
      opening: 'other',
      ctaType: 'none',
      cta: null,
      links: [],
      mentionedCompetitors: [],
      isPinned: false,
      isRepost: false,
      isReply: true,
      replyTo: {
        url: buildThirdPartyUrl(buildPostId(ASKED_GROUP + companyIndex, index + 1)),
        text: answered.asked,
        textPt: answered.askedPt,
        publishedAt: addDays(publishedAt, -1),
      },
      metrics: buildMetrics(likes),
      metricsApproximate: isApproximate(likes),
      opened: false,
      repliesRead: 0,
      imageText: null,
      structure: null,
      promise: null,
      whyItWorked: null,
      video: null,
    }
  })
}

export function buildCompanyPosts(input: CompanyPostsInput) {
  const { company, companyIndex, rivals } = input
  const plans = planPosts(input)
  const ranking = rankByLikes(plans)

  const originals = plans.map((plan, index) => {
    const template = TEMPLATES[plan.templateIndex % TEMPLATES.length]
    const rank = ranking.indexOf(index)
    const opened = rank < OPENED_POSTS
    const isThread = template.opening === 'opinion'
    const isVideo = template.format === 'video'
    const link = LINK_DESTINATIONS[template.ctaType]

    return {
      url: `https://x.com/${company.handle}/status/${buildPostId(companyIndex, index + 1)}`,
      publishedAt: plan.publishedAt,
      source: plan.source,
      text: template.text,
      textPt: opened ? template.textPt : null,
      textTruncated: false,
      language: template.language,
      format: template.format,
      isThread,
      threadLength: isThread ? THREAD_LENGTH : null,
      videoDurationSeconds: isVideo ? VIDEO_SECONDS : null,
      theme: template.theme,
      opening: template.opening,
      ctaType: template.ctaType,
      cta: template.ctaType === 'none' ? null : 'Conte aqui ou teste na próxima reunião',
      links: link
        ? [{ url: `https://${company.domain}/${link.destination}`, destination: link.destination, placement: opened && rank % 2 === 1 ? 'first_reply' : 'post', offer: link.offer }]
        : [],
      mentionedCompetitors: template.theme === 'Integrações' && rank % 4 === 0 ? [rivals[0]] : [],
      isPinned: plan.source === 'pinned',
      isRepost: false,
      isReply: false,
      metrics: buildMetrics(plan.likes),
      metricsApproximate: isApproximate(plan.likes),
      opened,
      repliesRead: opened ? (rank < POSTS_WITH_DEEP_REPLIES ? DEEP_REPLIES_READ : SHALLOW_REPLIES_READ) : 0,
      imageText: opened && template.format === 'image' ? 'As 7 perguntas da chamada' : null,
      structure: opened ? 'Situação, o que o produto faz e convite' : null,
      promise: opened ? 'Sair da reunião com tudo registrado' : null,
      whyItWorked: opened ? 'Mostra o resultado antes de explicar e pede uma ação pequena.' : null,
      video: opened && isVideo ? buildVideoAnalysis(company.name) : null,
    }
  })

  return [...originals, ...buildReplyPosts(input)]
}

export type XDemoPost = ReturnType<typeof buildCompanyPosts>[number]
