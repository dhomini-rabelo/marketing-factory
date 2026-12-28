import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'

export const EVIDENCE_URL = 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000101/'

export function buildAnalysis(overrides: Partial<LinkedinAnalysisHttp> = {}): LinkedinAnalysisHttp {
  return {
    schema: 'linkedin-analysis-v1',
    analyzedAt: '2026-12-10',
    collectedAt: '2026-12-08',
    collectionFolder: 'coletas/2026-12-08',
    competitors: ['Alfa', 'Beta'],
    missingCompetitors: [],
    opening: {
      question: 'O que os concorrentes publicam no LinkedIn?',
      answer: 'Publicam carrossel e texto curto, com ritmo semanal.',
      certainty: 'média',
      certaintyReason: 'Amostra de 20 posts por concorrente.',
      unknowns: [{ item: 'Alcance real dos posts', searchedIn: 'página pública' }],
    },
    conclusions: [
      {
        text: 'Carrossel concentra as maiores reações.',
        kind: 'fact',
        certainty: 'alta',
        evidences: [{ statement: 'Post de 120 reações em carrossel', ref: 'P1', url: EVIDENCE_URL, competitor: 'Alfa' }],
      },
      { text: 'A frequência sobe às terças.', kind: 'inference', certainty: 'baixa', evidences: [] },
    ],
    base: { files: [{ name: 'alfa.json', use: 'Posts da Alfa' }], samples: [] },
    competitorReports: [
      {
        competitor: 'Alfa',
        sections: [{ id: 'formatos', title: 'Formatos', blocks: [{ type: 'note', text: 'Predomina carrossel.' }] }],
      },
    ],
    crossCompetitor: {
      status: 'done',
      blocks: [
        { type: 'table', caption: 'Formatos por concorrente', columns: ['Concorrente', 'Formato'], rows: [['Alfa', 'Carrossel']] },
      ],
    },
    recommendation: {
      intro: 'Testar carrossel semanal.',
      items: [{ title: 'Carrossel às terças', kind: 'hypothesis', text: 'Publicar às terças.', evidence: 'Conclusão 2', test: 'Quatro semanas' }],
    },
    confidence: {
      rows: [{ claim: 'Carrossel engaja mais', sample: '20 posts', level: 'média', reason: 'Amostra pequena' }],
      nullFields: null,
      divergences: [],
    },
    missing: [{ title: 'Impressões', text: 'Não aparecem na página pública.', answers: 'Alcance real' }],
    assumptions: ['Reações públicas representam o engajamento.'],
    savedAt: '2026-12-10T12:00:00.000Z',
    ...overrides,
  }
}
