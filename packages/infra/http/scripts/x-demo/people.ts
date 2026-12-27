import type { XDemoCompany } from './companies'
import {
  addDays,
  buildMetrics,
  buildPostId,
  buildProfilePostUrl,
  buildVideoAnalysis,
  isApproximate,
  toBrand,
  XPeriod,
} from './shared'

const PERSON_POST_GROUP = 50
const OPENED_PER_PERSON = 2
const OPENED_PEOPLE_POSTS = 8
const REPLIES_READ = 5
const VIDEO_SECONDS = 58
const RECENT_STEP_DAYS = 8
const SEARCH_FIRST_AGE_DAYS = 140
const SEARCH_STEP_DAYS = 61

type PostKey = keyof typeof PERSON_POSTS

const PERSON_POSTS = {
  origin: { about: 'company', theme: 'Bastidores da empresa', opening: 'situation', format: 'text', likes: 3.2, isThread: true, text: 'A {b} nasceu depois que perdemos um cliente por uma promessa que ninguém anotou. Um fio.', textPt: null },
  roadmap: { about: 'product', theme: 'Resumo automático', opening: 'announcement', format: 'video', likes: 2.4, isThread: false, text: 'Shipping today: summaries in Portuguese, built with the teams who kept asking.', textPt: 'No ar hoje: resumos em português, feitos com os times que pediam.' },
  incident: { about: 'company', theme: 'Bastidores da empresa', opening: 'announcement', format: 'text', likes: 1.9, isThread: true, text: 'Sobre a queda de ontem: o que aconteceu, quem foi afetado e o que mudamos.', textPt: null },
  pricing: { about: 'company', theme: 'Vendas', opening: 'opinion', format: 'text', likes: 1.3, isThread: false, text: 'Preço por usuário é ruim para time pequeno. Estamos revendo, sem data prometida.', textPt: null },
  listening: { about: 'product', theme: 'Integrações', opening: 'number', format: 'image', likes: 1.1, isThread: false, text: 'I read 40 support threads this week. 17 were about the CRM sync.', textPt: 'Li 40 conversas de suporte nesta semana. 17 eram sobre a sincronia com o CRM.' },
  consent: { about: 'product', theme: 'Privacidade', opening: 'question', format: 'poll', likes: 0.8, isThread: false, text: 'Antes de gravar, vocês avisam em voz alta ou confiam no aviso na tela?', textPt: null },
  market: { about: 'market', theme: 'Resumo automático', opening: 'opinion', format: 'text', likes: 1.6, isThread: false, text: 'Meeting notes are becoming a feature. The product is what happens after them.', textPt: 'A anotação de reunião está virando um recurso. O produto é o que vem depois.' },
  sales: { about: 'market', theme: 'Vendas', opening: 'number', format: 'text', likes: 0.9, isThread: false, text: '3 perguntas que ouvimos em toda chamada de vendas quando o assunto é gravar.', textPt: null },
  demo: { about: 'product', theme: 'Integrações', opening: 'demo', format: 'video', likes: 1.4, isThread: false, text: 'Do fim da chamada ao card no funil, em 30 segundos.', textPt: null },
  hiring: { about: 'company', theme: 'Bastidores da empresa', opening: 'announcement', format: 'text', likes: 0.5, isThread: false, text: 'A {b} procura quem goste de suporte e escreva bem em português.', textPt: null },
  humor: { about: 'market', theme: 'Humor de reunião', opening: 'situation', format: 'gif', likes: 0.7, isThread: false, text: 'Reunião para decidir a data da próxima reunião. Sobrevivi.', textPt: null },
  personal: { about: 'other', theme: null, opening: null, format: 'image', likes: 0.4, isThread: false, text: '', textPt: null },
} as const

type PersonPlan = {
  name: string
  role: string
  roleType: 'founder' | 'executive' | 'product' | 'marketing' | 'sales' | 'other'
  evidenceType: 'bio' | 'affiliate_badge' | 'company_post'
  foundVia: 'read_posts' | 'affiliates' | 'people_search' | 'mention' | 'company_reply'
  mainTopic: string
  recent: PostKey[]
  search: PostKey[]
}

const ROSTER: PersonPlan[] = [
  { name: 'Marina Prado', role: 'CEO e cofundadora', roleType: 'founder', evidenceType: 'bio', foundVia: 'people_search', mainTopic: 'Decisões da empresa e o que ouve de clientes', recent: ['roadmap', 'listening', 'pricing', 'market', 'personal', 'sales', 'consent', 'hiring', 'humor', 'demo'], search: ['origin', 'incident'] },
  { name: 'Davi Couto', role: 'CTO e cofundador', roleType: 'founder', evidenceType: 'bio', foundVia: 'company_reply', mainTopic: 'Falhas, correções e engenharia', recent: ['incident', 'demo', 'personal', 'consent'], search: ['roadmap'] },
  { name: 'Rafa Nunes', role: 'Head de produto', roleType: 'product', evidenceType: 'affiliate_badge', foundVia: 'affiliates', mainTopic: 'O que entra no produto', recent: ['listening', 'demo', 'consent'], search: [] },
  { name: 'Lia Matos', role: 'Head de marketing', roleType: 'marketing', evidenceType: 'company_post', foundVia: 'read_posts', mainTopic: 'Campanhas e humor de reunião', recent: ['humor', 'sales'], search: ['roadmap'] },
  { name: 'Caio Reis', role: 'Líder de vendas', roleType: 'sales', evidenceType: 'bio', foundVia: 'mention', mainTopic: 'Chamadas de vendas', recent: ['sales', 'pricing'], search: [] },
  { name: 'Bia Torres', role: 'Diretora de operações', roleType: 'executive', evidenceType: 'company_post', foundVia: 'company_reply', mainTopic: 'Atendimento e prazos', recent: ['hiring', 'personal'], search: [] },
  { name: 'Theo Lima', role: 'Suporte ao cliente', roleType: 'other', evidenceType: 'affiliate_badge', foundVia: 'company_reply', mainTopic: 'Dúvidas de quem usa', recent: ['consent'], search: [] },
  { name: 'Nina Sales', role: 'Designer de produto', roleType: 'product', evidenceType: 'bio', foundVia: 'read_posts', mainTopic: 'Telas e acessibilidade', recent: ['personal', 'demo'], search: [] },
  { name: 'Igor Paz', role: 'Relações com desenvolvedores', roleType: 'marketing', evidenceType: 'affiliate_badge', foundVia: 'affiliates', mainTopic: 'API e integrações', recent: ['listening'], search: [] },
  { name: 'Sofia Brandão', role: 'Executiva de contas', roleType: 'sales', evidenceType: 'bio', foundVia: 'people_search', mainTopic: 'Sem post lido no período', recent: [], search: [] },
]

export type XDemoPeopleInput = {
  company: XDemoCompany
  companyIndex: number
  period: XPeriod
  today: string
}

export function buildPersonHandle(company: XDemoCompany, index: number): string {
  return `ex_${company.handle.replace('ex_', '')}_p${index + 1}`
}

function buildPersonPosts({ company, companyIndex, today }: XDemoPeopleInput, plan: PersonPlan, index: number) {
  const handle = buildPersonHandle(company, index)
  const planned = [
    ...plan.recent.map((key, order) => ({ key, source: 'recent', age: 3 + index * 2 + order * RECENT_STEP_DAYS })),
    ...plan.search.map((key, order) => ({ key, source: 'search', age: SEARCH_FIRST_AGE_DAYS + order * SEARCH_STEP_DAYS })),
  ]

  return planned.map(({ key, source, age }, order) => {
    const template = PERSON_POSTS[key]
    const likes = Math.round((company.baseLikes * template.likes) / (1 + index * 0.4)) + 2
    const text = template.text.replaceAll('{b}', toBrand(company.name))

    return {
      url: buildProfilePostUrl(handle, buildPostId(PERSON_POST_GROUP + companyIndex, index * 20 + order + 1)),
      publishedAt: addDays(today, -age),
      source,
      about: template.about,
      text,
      textPt: template.textPt,
      textTruncated: false,
      language: template.textPt ? 'en' : 'pt',
      theme: template.theme,
      opening: template.opening,
      format: template.format,
      isThread: template.isThread,
      metrics: buildMetrics(likes),
      metricsApproximate: isApproximate(likes),
      likes,
    }
  })
}

function openStrongest(posts: ReturnType<typeof buildPersonPosts>, companyName: string, budget: number) {
  const strongest = posts
    .filter((post) => post.about !== 'other')
    .sort((left, right) => right.likes - left.likes)
    .slice(0, Math.min(OPENED_PER_PERSON, budget))

  return posts.map(({ likes: _likes, ...post }) => {
    const opened = strongest.some((candidate) => candidate.url === post.url)

    return {
      ...post,
      opened,
      repliesRead: opened ? REPLIES_READ : 0,
      video: opened && post.format === 'video'
        ? { ...buildVideoAnalysis(toBrand(companyName)), person: true }
        : null,
      videoDurationSeconds: post.format === 'video' ? VIDEO_SECONDS : null,
      whyItWorked: opened ? 'Fala na primeira pessoa e conta um caso concreto.' : null,
    }
  })
}

export function buildRepresentatives(input: XDemoPeopleInput) {
  const { company, period, today } = input
  let budget = OPENED_PEOPLE_POSTS

  return ROSTER.slice(0, company.representativesCount).map((plan, index) => {
    const handle = buildPersonHandle(company, index)
    const posts = openStrongest(buildPersonPosts(input, plan, index), company.name, budget)
    const recent = posts.filter((post) => post.source === 'recent')
    const reachedLimit = recent.length === 10

    budget -= posts.filter((post) => post.opened).length

    return {
      handle,
      name: `${plan.name} (exemplo)`,
      url: `https://x.com/${handle}`,
      role: plan.role,
      roleType: plan.roleType,
      followers: Math.round(company.followers / (index + 2)),
      followersApproximate: index % 2 === 0,
      mainTopic: plan.mainTopic,
      evidenceType: plan.evidenceType,
      evidence: `Vínculo de exemplo: ${plan.role} na ${company.name}`,
      evidenceUrl: plan.evidenceType === 'company_post'
        ? buildProfilePostUrl(company.handle, buildPostId(PERSON_POST_GROUP + input.companyIndex, 900 + index))
        : null,
      foundVia: plan.foundVia,
      reading: {
        start: reachedLimit ? recent[recent.length - 1].publishedAt : period.start,
        end: today,
        originalsRead: recent.length,
        reachedLimit,
        isContinuous: plan.roleType !== 'executive',
      },
      posts,
    }
  })
}

export type XDemoRepresentative = ReturnType<typeof buildRepresentatives>[number]
