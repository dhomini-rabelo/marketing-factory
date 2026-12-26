import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  LinkedinAnalysis,
  LinkedinAnalysisPayload,
  LinkedinAnalysisProps,
} from '@domain/competitor-analysis/enterprise/entities/linkedin-analysis'

export function makeLinkedinAnalysisPayload(
  overrides: Partial<LinkedinAnalysisPayload> = {},
): LinkedinAnalysisPayload {
  return {
    schema: 'linkedin-analysis/1',
    analyzedAt: '2026-12-25T10:00:00-03:00',
    collectedAt: '2026-12-24T15:20:00-03:00',
    collectionFolder: 'coletas/2026-12-24-2',
    competitors: ['Alfa Pesquisa'],
    missingCompetitors: [],
    opening: {
      question: 'O que a amostra sustenta e o que não?',
      answer: some.string(),
      certainty: 'média',
      certaintyReason: some.string(),
      unknowns: [{ item: some.string(), searchedIn: some.string() }],
    },
    conclusions: [
      {
        text: some.string(),
        kind: 'fact',
        certainty: 'alta',
        evidences: [
          {
            statement: some.string(),
            ref: 'P1',
            url: 'https://www.linkedin.com/feed/update/urn:li:activity:1/',
          },
        ],
      },
    ],
    base: {
      files: [{ name: 'alfa.json', use: some.string() }],
      samples: [{ competitor: 'Alfa Pesquisa', rows: [{ label: 'Posts', value: '31' }] }],
    },
    competitorReports: [
      {
        competitor: 'Alfa Pesquisa',
        sections: [
          {
            id: 'identity',
            title: 'Identidade',
            blocks: [
              { type: 'finding', kind: 'fact', text: some.string() },
              { type: 'table', columns: ['A', 'B'], rows: [['1', '2']] },
              { type: 'note', text: some.string() },
            ],
          },
        ],
      },
    ],
    crossCompetitor: { status: 'not_possible', blocks: [{ type: 'note', text: some.string() }] },
    recommendation: {
      intro: some.string(),
      items: [
        {
          title: some.string(),
          kind: 'hypothesis',
          text: some.string(),
          evidence: some.string(),
          test: some.string(),
        },
      ],
    },
    confidence: {
      rows: [{ claim: some.string(), sample: '31 posts', level: 'média', reason: some.string() }],
      nullFields: null,
      divergences: [],
    },
    missing: [{ title: some.string(), text: some.string(), answers: some.string() }],
    assumptions: [some.string()],
    ...overrides,
  }
}

export function makeLinkedinAnalysis(
  overrides: Partial<LinkedinAnalysisProps> = {},
): LinkedinAnalysis {
  return LinkedinAnalysis.create({
    projectId: createID(),
    data: makeLinkedinAnalysisPayload(),
    savedAt: '2026-12-25T13:00:00.000Z',
    ...overrides,
  })
}
