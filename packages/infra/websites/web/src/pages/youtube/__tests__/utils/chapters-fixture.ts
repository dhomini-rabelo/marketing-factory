import type { YoutubeResearch } from '@/api/models/youtube-research'
import type {
  ChapterId,
  ChapterOpening,
  Claim,
  Finding,
  StudyEvidence,
  StudyMarket,
  YoutubeResearchChapters,
} from '@/api/models/youtube-research-chapters'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

export const PAGE_EVIDENCE: StudyEvidence = {
  kind: 'page',
  text: 'Sete em cada dez times gravam reuniões.',
  isLiteral: false,
  language: 'pt',
  translation: null,
  sourceName: 'Panorama de reuniões',
  url: 'https://example.com/panorama',
  method: null,
  publishedAt: '2026-09-14',
  readAt: '2026-12-24',
  market: 'brazil',
  isInterested: false,
  warnings: [],
}

export const COMMENT_EVIDENCE: StudyEvidence = {
  kind: 'comment',
  text: 'I stopped using it when the bot joined without asking.',
  isLiteral: true,
  language: 'en',
  translation: 'Parei de usar quando o robô entrou sem pedir.',
  sourceName: 'Fathom review after one year',
  url: 'https://www.youtube.com/watch?v=review-1',
  method: null,
  publishedAt: '2025-03',
  readAt: '2026-12-23',
  market: 'abroad',
  isInterested: true,
  warnings: ['approximate_date'],
}

export const COUNT_EVIDENCE: StudyEvidence = {
  kind: 'sample_count',
  text: '12 dos 40 vídeos entre os cinco primeiros resultados estão em inglês.',
  isLiteral: false,
  language: 'pt',
  translation: null,
  sourceName: 'Amostra desta pesquisa',
  url: null,
  method: 'Vídeos entre os cinco primeiros das buscas em português',
  publishedAt: null,
  readAt: '2026-12-24',
  market: 'brazil',
  isInterested: false,
  warnings: ['market_from_language'],
}

function buildOpening(question: string, subject: string): ChapterOpening {
  return {
    question,
    answers: { brazil: `No Brasil, ${subject} ainda é pouco medido.`, abroad: `No exterior, ${subject} já tem números.` },
    certainty: 'medium',
    certaintyReason: `Há poucas fontes sobre ${subject}.`,
    unknowns: [{ item: `Peso de ${subject} no Brasil`, searchedIn: 'buscas na web e páginas abertas' }],
  }
}

function buildFinding(id: string, market: StudyMarket, title: string): Finding {
  return {
    id,
    tag: market === 'brazil' ? 'preço' : 'setor',
    title,
    reach: '33 comentários em 4 vídeos',
    market,
    certainty: 'medium',
    counterpoint: 'A amostra é pequena.',
    evidences: [market === 'brazil' ? PAGE_EVIDENCE : COMMENT_EVIDENCE],
  }
}

function buildFindings(id: string, subject: string): Finding[] {
  return [
    buildFinding(`${id}-brasil`, 'brazil', `${subject} no Brasil`),
    buildFinding(`${id}-exterior`, 'abroad', `${subject} no exterior`),
  ]
}

function buildClaim(text: string): Claim {
  return { text, evidences: [PAGE_EVIDENCE] }
}

function buildProfile(brand: string) {
  return {
    brand,
    promise: buildClaim(`${brand} promete ata pronta`),
    audience: buildClaim(`${brand} fala com times de vendas`),
    highlights: buildClaim(`${brand} destaca o resumo automático`),
    proof: buildClaim(`${brand} mostra depoimentos de clientes`),
    callToAction: buildClaim(`${brand} chama para o plano grátis`),
    changes: buildClaim(`${brand} passou a falar de agentes`),
    difference: buildClaim(`${brand} se diferencia pela integração`),
    pricing: buildClaim(`${brand} cobra por usuário`),
  }
}

function buildBrazilPresence(brand: string) {
  return {
    brand,
    site: buildClaim(`${brand} tem site em português`),
    priceInReais: { text: `Preço em reais de ${brand} não achado nas páginas abertas`, evidences: [] },
    transcription: buildClaim(`${brand} transcreve em português`),
    brazilianCustomer: { text: `Cliente brasileiro de ${brand} não achado nas páginas abertas`, evidences: [] },
  }
}

function buildConclusion(id: string, markets: StudyMarket[], text: string, chapterId: ChapterId) {
  return { id, text, markets, certainty: 'high' as const, evidences: [{ ...PAGE_EVIDENCE, chapterId }] }
}

export const YOUTUBE_CHAPTERS: YoutubeResearchChapters = {
  summary: {
    opening: buildOpening('O que a pesquisa mostra?', 'o conjunto da pesquisa'),
    conclusions: [
      buildConclusion('uso-brasil', ['brazil'], 'Gravar reunião já é hábito no Brasil', 'market'),
      buildConclusion('consentimento', ['abroad'], 'O robô na sala incomoda no exterior', 'customers'),
    ],
    reading: {
      pagesOpened: 27,
      webSearches: 24,
      notCollected: [{ item: 'Transcrições dos canais oficiais', reason: 'nenhum vídeo tem transcrição' }],
    },
  },
  market: {
    opening: buildOpening('Como está o mercado?', 'o tamanho do mercado'),
    usage: buildFindings('uso', 'Times gravam reuniões'),
    sizes: [
      {
        id: 'assistentes-global',
        scope: 'Assistentes de reunião no mundo',
        baseYear: '2025',
        value: 'US$ 3,2 bilhões',
        projection: 'US$ 9 bilhões em 2030',
        growth: '23% ao ano',
        evidence: COMMENT_EVIDENCE,
      },
    ],
    alternatives: [
      {
        id: 'anotacao-manual',
        name: 'Anotação manual',
        feature: 'ata escrita por uma pessoa',
        plan: 'sem custo de assinatura',
        portuguese: 'sim',
        limit: 'depende de quem anota',
        evidences: [PAGE_EVIDENCE],
      },
    ],
    rules: [
      {
        id: 'aviso-de-gravacao',
        subject: 'recording',
        point: 'Quem participa precisa saber da gravação',
        origin: 'law',
        market: 'brazil',
        evidence: PAGE_EVIDENCE,
      },
      {
        id: 'publicidade-sinalizada',
        subject: 'creator_advertising',
        point: 'Vídeo pago precisa ser identificado',
        origin: 'official_guide',
        market: 'abroad',
        evidence: COMMENT_EVIDENCE,
      },
    ],
  },
  customers: {
    opening: buildOpening('Quem são os clientes?', 'o perfil do cliente'),
    situations: buildFindings('situacao', 'Vendedor com muitas chamadas'),
    goals: buildFindings('objetivo', 'Não perder o combinado'),
    barriers: buildFindings('barreira', 'Medo de gravar sem consentimento'),
    praises: buildFindings('elogio', 'Resumo chega na hora'),
    stages: buildFindings('etapa', 'Comparando planos grátis'),
    questions: buildFindings('pergunta', 'Funciona sem robô na sala'),
    vocabulary: [
      {
        id: 'ata-automatica',
        expression: 'ata automática',
        market: 'brazil',
        usedBy: 'customer',
        reveals: 'espera o documento pronto',
        reach: '8 comentários',
        evidence: PAGE_EVIDENCE,
      },
      {
        id: 'note-taker',
        expression: 'note taker',
        market: 'abroad',
        usedBy: 'brand',
        reveals: 'vende o robô como anotador',
        reach: null,
        evidence: COMMENT_EVIDENCE,
      },
    ],
  },
  competitors: {
    opening: buildOpening('O que os concorrentes prometem?', 'a promessa das marcas'),
    profiles: [buildProfile('Fathom'), buildProfile('Otter.ai')],
    promises: [
      { id: 'ata-pronta', promise: 'Ata pronta ao fim da chamada', reach: 'all', brands: ['Fathom', 'Otter.ai'], evidences: [PAGE_EVIDENCE] },
    ],
    brazil: [buildBrazilPresence('Fathom'), buildBrazilPresence('Otter.ai')],
    criticisms: [
      { ...buildFinding('robo-na-sala', 'brazil', 'O robô na sala constrange'), brands: ['Fathom'] },
      { ...buildFinding('cobranca', 'abroad', 'A cobrança surpreende'), brands: ['Otter.ai'] },
    ],
    ownChannelUse: buildFindings('canal-proprio', 'Marca conta que usa o canal para suporte'),
    otherBrands: [{ id: 'meetgeek', name: 'MeetGeek', role: 'aparece em comparativos', evidences: [PAGE_EVIDENCE] }],
  },
  channel: {
    opening: buildOpening('Que peso o YouTube tem na escolha?', 'o peso do YouTube'),
    influence: buildFindings('influencia', 'Vídeo pesa na escolha'),
    measures: [
      {
        id: 'citacoes-ia',
        topic: 'respostas de IA',
        finding: 'O YouTube aparece em 8,75% das citações',
        sample: 'perguntas em inglês',
        measuredBy: 'Profound',
        doesNotProve: 'Não mede o Brasil',
        evidence: COMMENT_EVIDENCE,
      },
    ],
    searchOccupation: buildFindings('busca', 'Vídeo em inglês ocupa o topo'),
    cases: [
      {
        id: 'caso-tutorial',
        company: 'Loom',
        measured: 'cadastros vindos de tutoriais',
        forBusinesses: 'yes',
        toldBy: 'a própria empresa',
        evidence: PAGE_EVIDENCE,
      },
    ],
  },
  content: {
    opening: buildOpening('Que conteúdo rende?', 'o conteúdo que rende'),
    construction: buildFindings('construcao', 'Tela aparece nos primeiros segundos'),
    themes: [
      {
        id: 'sem-robo',
        theme: 'Gravar sem robô',
        direction: 'growing',
        market: 'abroad',
        reading: 'Os vídeos recentes rendem acima da mediana',
        certainty: 'low',
        evidences: [COUNT_EVIDENCE],
      },
    ],
    formats: buildFindings('formato', 'Tutorial curto rende mais'),
  },
  creators: {
    opening: buildOpening('Quem são os criadores?', 'o trabalho dos criadores'),
    types: buildFindings('tipo', 'Canal de tutorial'),
    earnings: buildFindings('ganho', 'Comissão por assinatura'),
    payments: [
      {
        id: 'afiliado-fathom',
        payer: 'Fathom',
        network: 'programa próprio',
        value: '15% por venda',
        rule: 'vale por doze meses',
        market: 'abroad',
        evidence: COMMENT_EVIDENCE,
      },
    ],
  },
  opportunities: {
    opening: buildOpening('Que espaços estão abertos?', 'o espaço sem dono'),
    crossReading: [
      {
        id: 'consentimento',
        pain: 'Constrangimento com o robô',
        market: 'brazil',
        customers: buildClaim('Clientes reclamam do robô'),
        promisedBy: buildClaim('Fathom promete aviso automático'),
        criticized: buildClaim('O aviso é criticado'),
        content: { text: 'Vídeo sobre o tema não achado nas buscas feitas', evidences: [] },
        suggests: 'A dor é pouco atendida em vídeo',
        doesNotProve: 'Não mede quantas pessoas sentem a dor',
      },
    ],
    spaces: [
      {
        id: 'consentimento-em-portugues',
        title: 'Consentimento de gravação em português',
        pain: 'Constrangimento com o robô',
        market: 'brazil',
        missing: 'content',
        proof: buildClaim('Há comentários pedindo orientação'),
        counterproof: { text: 'Nenhum vídeo contrário achado nas buscas feitas', evidences: [] },
        certainty: 'low',
        certaintyReason: 'São poucos comentários.',
        searchedIn: 'buscas em português no YouTube',
        wouldConfirm: 'Entrevista com quem grava reuniões',
      },
    ],
  },
}

export const STUDY_RESEARCH: YoutubeResearch = { ...YOUTUBE_RESEARCH, chapters: YOUTUBE_CHAPTERS }
