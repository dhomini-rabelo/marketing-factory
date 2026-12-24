import { describe, expect, it } from 'vitest'
import {
  makeXCategoryDocument,
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXCreatorsDocument,
  makeXRound,
  makeXRoundDocument,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { checkXRound } from '@domain/competitor-analysis/application/utils/check-x-round'
import {
  XCollectionStatus,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRoundDocumentKind } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const round = makeXRound({
  expectedCompetitors: [
    { name: 'tl;dv', normalizedName: 'tl;dv' },
    { name: 'Fathom', normalizedName: 'fathom' },
  ],
})

const competitors = [makeXCompetitorData({ name: 'tl;dv' }), makeXCompetitorData({ name: 'Fathom' })]

const documents = [
  makeXRoundDocument({ kind: XRoundDocumentKind.CREATORS }),
  makeXRoundDocument({ kind: XRoundDocumentKind.CATEGORY }),
  makeXRoundDocument({ kind: XRoundDocumentKind.SYNTHESIS }),
]

describe('checkXRound', () => {
  it('is complete when every competitor, creators, category and synthesis are in', () => {
    expect(checkXRound({ round, competitors, documents })).toEqual({
      status: 'complete',
      missing: { competitors: [], creators: null, category: null, synthesis: null },
      staleSynthesis: false,
    })
  })

  it('lists everything that was not saved', () => {
    expect(checkXRound({ round, competitors: [], documents: [] })).toEqual({
      status: 'partial',
      missing: {
        competitors: [
          { name: 'tl;dv', reason: 'not_saved', stages: null },
          { name: 'Fathom', reason: 'not_saved', stages: null },
        ],
        creators: 'not_saved',
        category: 'not_saved',
        synthesis: 'not_saved',
      },
      staleSynthesis: false,
    })
  })

  it('lists partial documents with the stages of the partial competitor', () => {
    const partial = makeXCompetitorDocument({ status: XCollectionStatus.PARTIAL })
    const data = { ...partial, stages: { ...partial.stages, people: XStageStatus.INTERRUPTED } }

    const check = checkXRound({
      round,
      competitors: [makeXCompetitorData({ name: 'tl;dv', data }), competitors[1]],
      documents: [
        makeXRoundDocument({
          kind: XRoundDocumentKind.CREATORS,
          data: makeXCreatorsDocument({ status: XCollectionStatus.PARTIAL }),
        }),
        makeXRoundDocument({
          kind: XRoundDocumentKind.CATEGORY,
          data: makeXCategoryDocument({ status: XCollectionStatus.PARTIAL }),
        }),
        documents[2],
      ],
    })

    expect(check.status).toBe('partial')
    expect(check.missing).toEqual({
      competitors: [{ name: 'tl;dv', reason: 'partial', stages: data.stages }],
      creators: 'partial',
      category: 'partial',
      synthesis: null,
    })
  })

  it.each([
    ['a competitor', XRoundDocumentKind.SYNTHESIS],
    ['creators', XRoundDocumentKind.CREATORS],
    ['category', XRoundDocumentKind.CATEGORY],
  ])('marks the synthesis as stale when %s was saved after it', (label) => {
    const later = new Date('2026-12-30T00:00:00.000Z')
    const isCompetitorLater = label === 'a competitor'

    const check = checkXRound({
      round,
      competitors: isCompetitorLater
        ? [makeXCompetitorData({ name: 'tl;dv', savedAt: later }), competitors[1]]
        : competitors,
      documents: documents.map((document) =>
        document.props.kind === label
          ? makeXRoundDocument({ kind: document.props.kind, savedAt: later })
          : document,
      ),
    })

    expect(check).toMatchObject({ status: 'complete', staleSynthesis: true })
  })
})
