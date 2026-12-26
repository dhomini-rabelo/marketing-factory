import type {
  HomeMarket,
  MarketClaim,
  MarketCompetitorsChapter,
  MarketCustomersChapter,
  MarketEvidence,
  MarketFinding,
  MarketOpening,
  MarketOverviewChapter,
  MarketResearch,
  MarketSide,
  MarketSummaryChapter,
} from '@/api/models/market-research'
import { buildMarketResearchScope } from '@/pages/project-home/utils/build-market-research-scope'

export const PORTUGAL: HomeMarket = { name: 'Portugal', language: 'pt', currency: 'EUR' }

export const PORTUGAL_SCOPE = buildMarketResearchScope(PORTUGAL)

export const HOME_EVIDENCE: MarketEvidence = {
  kind: 'page',
  text: 'Sete em cada dez clínicas marcam por telefone.',
  isLiteral: false,
  language: 'pt',
  translation: null,
  sourceName: 'Panorama das clínicas',
  url: 'https://example.com/panorama',
  method: null,
  publishedAt: '2026-09-14',
  readAt: '2026-12-24',
  market: 'home',
  isInterested: false,
  warnings: [],
}

export const ABROAD_EVIDENCE: MarketEvidence = {
  kind: 'comment',
  text: 'I stopped using it when patients missed the reminders.',
  isLiteral: true,
  language: 'en',
  translation: 'Parei de usar quando os pacientes perderam os lembretes.',
  sourceName: 'Booking software after one year',
  url: 'https://example.com/review',
  method: null,
  publishedAt: '2025-03',
  readAt: '2026-12-23',
  market: 'abroad',
  isInterested: true,
  warnings: ['approximate_date'],
}

function buildOpening(question: string, subject: string): MarketOpening {
  return {
    question,
    answers: { home: `Em Portugal, ${subject} ainda é pouco medido.`, abroad: `No exterior, ${subject} já tem números.` },
    certainty: 'medium',
    certaintyReason: `Há poucas fontes sobre ${subject}.`,
    unknowns: [{ item: `Peso de ${subject} em Portugal`, searchedIn: 'buscas na web e páginas abertas' }],
  }
}

function buildFinding(id: string, market: MarketSide, title: string): MarketFinding {
  return {
    id,
    tag: market === 'home' ? 'preço' : 'setor',
    title,
    reach: '33 comentários em 4 páginas',
    market,
    certainty: 'medium',
    counterpoint: 'A amostra é pequena.',
    evidences: [market === 'home' ? HOME_EVIDENCE : ABROAD_EVIDENCE],
  }
}

function buildFindings(id: string, subject: string): MarketFinding[] {
  return [
    buildFinding(`${id}-portugal`, 'home', `${subject} em Portugal`),
    buildFinding(`${id}-exterior`, 'abroad', `${subject} no exterior`),
  ]
}

export const MARKET_CHAPTER: MarketOverviewChapter = {
  opening: buildOpening('Como está o mercado?', 'o tamanho do mercado'),
  usage: buildFindings('uso', 'Clínicas marcam consultas online'),
  sizes: [
    {
      id: 'agendamento-global',
      scope: 'Agendamento de consultas no mundo',
      baseYear: '2025',
      value: 'US$ 3,2 bilhões',
      projection: 'US$ 9 bilhões em 2030',
      growth: '23% ao ano',
      evidence: ABROAD_EVIDENCE,
    },
  ],
  alternatives: [
    {
      id: 'agenda-em-papel',
      name: 'Agenda em papel',
      feature: 'marcação escrita pela recepção',
      plan: 'sem custo de assinatura',
      localLanguage: 'sim',
      limit: 'depende de quem atende',
      evidences: [HOME_EVIDENCE],
    },
  ],
  rules: [
    {
      id: 'consentimento',
      subject: 'product_use',
      point: 'O paciente precisa consentir no uso dos dados',
      origin: 'law',
      market: 'home',
      evidence: HOME_EVIDENCE,
    },
    {
      id: 'publicidade-sinalizada',
      subject: 'advertising',
      point: 'Conteúdo pago precisa ser identificado',
      origin: 'official_guide',
      market: 'abroad',
      evidence: ABROAD_EVIDENCE,
    },
  ],
}

export const CUSTOMERS_CHAPTER: MarketCustomersChapter = {
  opening: buildOpening('Quem são os clientes?', 'o perfil do cliente'),
  situations: buildFindings('situacao', 'Recepção com o telefone ocupado'),
  goals: buildFindings('objetivo', 'Não perder marcações'),
  barriers: buildFindings('barreira', 'Medo de expor dados do paciente'),
  praises: buildFindings('elogio', 'Lembrete chega a tempo'),
  stages: buildFindings('etapa', 'Comparando planos grátis'),
  questions: buildFindings('pergunta', 'Funciona sem aplicativo'),
  vocabulary: [
    {
      id: 'marcacao-online',
      expression: 'marcação online',
      market: 'home',
      usedBy: 'customer',
      reveals: 'espera marcar sem telefonar',
      reach: '8 comentários',
      evidence: HOME_EVIDENCE,
    },
    {
      id: 'no-show',
      expression: 'no-show',
      market: 'abroad',
      usedBy: 'brand',
      reveals: 'vende a redução de faltas',
      reach: null,
      evidence: ABROAD_EVIDENCE,
    },
  ],
}

function buildClaim(text: string): MarketClaim {
  return { text, evidences: [HOME_EVIDENCE] }
}

export const COMPETITORS_CHAPTER: MarketCompetitorsChapter = {
  opening: buildOpening('Quem já atende esse cliente?', 'a disputa'),
  profiles: [
    {
      brand: 'AgendaJá',
      promise: buildClaim('AgendaJá promete agenda cheia'),
      audience: buildClaim('Clínicas pequenas'),
      highlights: buildClaim('Lembrete por SMS'),
      proof: buildClaim('Três depoimentos'),
      callToAction: buildClaim('Testar grátis'),
      changes: buildClaim('Passou a cobrar por profissional'),
      difference: buildClaim('AgendaJá funciona sem aplicativo'),
      pricing: buildClaim('29 euros por mês'),
    },
  ],
  promises: [
    { id: 'menos-faltas', promise: 'Menos faltas', reach: 'all', brands: ['AgendaJá'], evidences: [HOME_EVIDENCE] },
  ],
  homePresence: [
    {
      brand: 'AgendaJá',
      site: buildClaim('AgendaJá tem site português'),
      localPrice: buildClaim('Preço publicado em euros'),
      localLanguage: buildClaim('Não transcreve'),
      localCustomer: buildClaim('Uma clínica de Braga'),
    },
  ],
  criticisms: [
    { ...buildFinding('suporte', 'home', 'O suporte demora'), brands: ['AgendaJá'] },
    { ...buildFinding('cobranca', 'abroad', 'A cobrança surpreende'), brands: ['Calendly'] },
  ],
  otherBrands: [{ id: 'doctoralia', name: 'Doctoralia', role: 'aparece em comparativos', evidences: [HOME_EVIDENCE] }],
}

export const SUMMARY_CHAPTER: MarketSummaryChapter = {
  opening: buildOpening('O que a pesquisa mostra?', 'o conjunto'),
  conclusions: [
    {
      id: 'telefone',
      text: 'A marcação ainda passa pelo telefone.',
      markets: ['home'],
      certainty: 'medium',
      evidences: [{ ...HOME_EVIDENCE, chapterId: 'market' }],
    },
  ],
  crossReading: [
    {
      id: 'faltas',
      pain: 'Paciente falta sem avisar',
      market: 'home',
      customers: buildClaim('A recepção liga para confirmar'),
      promisedBy: buildClaim('AgendaJá promete menos faltas'),
      criticized: buildClaim('Lembrete que não chega'),
      suggests: 'Há dor sem resposta clara.',
      doesNotProve: 'Não mede quantas clínicas sofrem.',
    },
  ],
  spaces: [
    {
      id: 'confirmacao',
      title: 'Confirmação sem telefonema',
      pain: 'Paciente falta sem avisar',
      market: 'home',
      missing: 'answer',
      proof: buildClaim('Clínicas confirmam à mão'),
      counterproof: buildClaim('AgendaJá já envia SMS'),
      certainty: 'low',
      certaintyReason: 'Uma fonte só.',
      searchedIn: 'sites das marcas',
      wouldConfirm: 'entrevistas com recepções',
    },
  ],
  reading: {
    pagesOpened: 27,
    webSearches: 24,
    note: 'Parte das páginas foi lida só no resultado de busca.',
    notCollected: [{ item: 'Preço da Calendly em euros', reason: 'não está publicado' }],
  },
}

export const MARKET_RESEARCH: MarketResearch = {
  projectId: 'p1',
  homeMarket: PORTUGAL,
  chapters: {
    summary: null,
    market: { researchedAt: '2026-12-20', savedAt: '2026-12-21T12:00:00.000Z', data: MARKET_CHAPTER },
    customers: { researchedAt: '2026-12-24', savedAt: '2026-12-24T12:00:00.000Z', data: CUSTOMERS_CHAPTER },
    competitors: null,
  },
}
