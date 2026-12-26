import type {
  ChapterOpening,
  Claim,
  StudyFinding,
  StudyEvidence,
  YoutubeResearchChapters,
} from '@domain/competitor-analysis/enterprise/entities/youtube-research-chapters'

export function makeStudyEvidence(overrides: Partial<StudyEvidence> = {}): StudyEvidence {
  return {
    kind: 'page',
    text: 'Fato lido na página.',
    isLiteral: false,
    language: 'pt',
    translation: null,
    sourceName: 'DataReportal',
    url: 'https://datareportal.com/reports/digital-2027-brazil',
    method: null,
    publishedAt: null,
    readAt: '2026-12-24',
    market: 'home',
    isInterested: false,
    warnings: [],
    ...overrides,
  }
}

export function makeClaim(overrides: Partial<Claim> = {}): Claim {
  return { text: 'Afirmação com prova.', evidences: [makeStudyEvidence()], ...overrides }
}

export function makeFinding(overrides: Partial<StudyFinding> = {}): StudyFinding {
  return {
    id: 'achado',
    tag: null,
    title: 'Achado em uma frase',
    reach: null,
    market: 'home',
    certainty: 'medium',
    counterpoint: null,
    evidences: [makeStudyEvidence()],
    ...overrides,
  }
}

function makeChapterOpening(): ChapterOpening {
  return {
    question: 'Qual é a pergunta do capítulo?',
    answers: { home: 'Resposta para o Brasil.', abroad: 'Resposta para o exterior.' },
    certainty: 'low',
    certaintyReason: 'Poucas fontes.',
    unknowns: [{ item: 'Número sobre o Brasil', searchedIn: 'buscas na web' }],
  }
}

export function makeYoutubeResearchChapters(
  overrides: Partial<YoutubeResearchChapters> = {},
): YoutubeResearchChapters {
  const opening = makeChapterOpening()

  return {
    summary: {
      opening,
      conclusions: [
        {
          id: 'conclusao',
          text: 'Conclusão da pesquisa.',
          markets: ['home'],
          certainty: 'medium',
          evidences: [{ ...makeStudyEvidence(), chapterId: 'channel' }],
        },
      ],
      reading: { notCollected: [{ item: 'Vendas', reason: 'não é público' }] },
    },
    competitors: { opening, ownChannelUse: [makeFinding()] },
    channel: {
      opening,
      influence: [makeFinding()],
      measures: [
        {
          id: 'medida',
          topic: 'alcance',
          finding: 'O alcance é alto.',
          sample: null,
          measuredBy: 'DataReportal',
          doesNotProve: 'Não mede a escolha.',
          evidence: makeStudyEvidence(),
        },
      ],
      searchOccupation: [],
      cases: [
        {
          id: 'caso',
          company: 'Loom',
          measured: 'Visitas',
          forBusinesses: 'unstated',
          toldBy: 'Loom',
          evidence: makeStudyEvidence(),
        },
      ],
    },
    content: {
      opening,
      construction: [makeFinding()],
      themes: [
        {
          id: 'assunto',
          theme: 'Tutorial de uso',
          direction: 'unclear',
          market: 'home',
          reading: 'Sem tendência clara.',
          certainty: 'low',
          evidences: [makeStudyEvidence()],
        },
      ],
      formats: [],
    },
    creators: {
      opening,
      types: [makeFinding()],
      earnings: [],
      payments: [
        {
          id: 'pagamento',
          payer: 'Fathom',
          network: 'YouTube',
          value: 'US$ 10',
          rule: 'Por assinatura',
          market: 'abroad',
          evidence: makeStudyEvidence(),
        },
      ],
    },
    opportunities: {
      opening,
      crossReading: [
        {
          id: 'leitura',
          pain: 'Perder o que foi dito',
          market: 'home',
          content: makeClaim(),
          suggests: 'A dor é conhecida.',
          doesNotProve: 'Não prova disposição para pagar.',
        },
      ],
      spaces: [
        {
          id: 'espaco',
          title: 'Explicação em português',
          pain: 'Entender como grava',
          market: 'home',
          missing: 'content',
          proof: makeClaim(),
          counterproof: makeClaim({ text: 'não achado em buscas na web', evidences: [] }),
          certainty: 'low',
          certaintyReason: 'Amostra pequena.',
          searchedIn: 'buscas na web',
          wouldConfirm: 'Volume de busca',
        },
      ],
    },
    ...overrides,
  }
}
