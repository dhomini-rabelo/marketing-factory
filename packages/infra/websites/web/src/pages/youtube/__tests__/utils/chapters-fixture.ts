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
  market: 'home',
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
  market: 'home',
  isInterested: false,
  warnings: ['market_from_language'],
}

function buildOpening(question: string, subject: string): ChapterOpening {
  return {
    question,
    answers: { home: `No Brasil, ${subject} ainda é pouco medido.`, abroad: `No exterior, ${subject} já tem números.` },
    certainty: 'medium',
    certaintyReason: `Há poucas fontes sobre ${subject}.`,
    unknowns: [{ item: `Peso de ${subject} no Brasil`, searchedIn: 'buscas na web e páginas abertas' }],
  }
}

function buildFinding(id: string, market: StudyMarket, title: string): Finding {
  return {
    id,
    tag: market === 'home' ? 'preço' : 'setor',
    title,
    reach: '33 comentários em 4 vídeos',
    market,
    certainty: 'medium',
    counterpoint: 'A amostra é pequena.',
    evidences: [market === 'home' ? PAGE_EVIDENCE : COMMENT_EVIDENCE],
  }
}

function buildFindings(id: string, subject: string): Finding[] {
  return [
    buildFinding(`${id}-brasil`, 'home', `${subject} no Brasil`),
    buildFinding(`${id}-exterior`, 'abroad', `${subject} no exterior`),
  ]
}

function buildClaim(text: string): Claim {
  return { text, evidences: [PAGE_EVIDENCE] }
}

function buildConclusion(id: string, markets: StudyMarket[], text: string, chapterId: Exclude<ChapterId, 'summary'>) {
  return { id, text, markets, certainty: 'high' as const, evidences: [{ ...PAGE_EVIDENCE, chapterId }] }
}

export const YOUTUBE_CHAPTERS: YoutubeResearchChapters = {
  summary: {
    opening: buildOpening('O que a pesquisa mostra?', 'o conjunto da pesquisa'),
    conclusions: [
      buildConclusion('uso-brasil', ['home'], 'Gravar reunião já é hábito no Brasil', 'content'),
      buildConclusion('consentimento', ['abroad'], 'O robô na sala incomoda no exterior', 'competitors'),
    ],
    reading: {
      notCollected: [{ item: 'Transcrições dos canais oficiais', reason: 'nenhum vídeo tem transcrição' }],
    },
  },
  competitors: {
    opening: buildOpening('Como os concorrentes usam o YouTube?', 'o canal das marcas'),
    ownChannelUse: buildFindings('canal-proprio', 'Marca conta que usa o canal para suporte'),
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
        market: 'home',
        content: buildClaim('Há um vídeo que mostra o aviso de gravação'),
        suggests: 'A dor é pouco atendida em vídeo',
        doesNotProve: 'Não mede quantas pessoas sentem a dor',
      },
    ],
    spaces: [
      {
        id: 'consentimento-em-portugues',
        title: 'Consentimento de gravação em português',
        pain: 'Constrangimento com o robô',
        market: 'home',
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
