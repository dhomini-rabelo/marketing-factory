import { describe, expect, it } from 'vitest'
import {
  makeXCategoryDocument,
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXCreatorsDocument,
  makeXRoundDocument,
  makeXSignal,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { listXSignalTopics } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'
import { XRoundDocumentKind } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

function makeSignals(...topics: string[]) {
  return topics.map((topic) => makeXSignal({ topic }))
}

describe('listXSignalTopics', () => {
  it('follows competitors in the expected order, then creators and category', () => {
    const topics = listXSignalTopics({
      expectedCompetitors: [
        { name: 'First', normalizedName: 'first' },
        { name: 'Second', normalizedName: 'second' },
      ],
      competitors: [
        makeXCompetitorData({
          name: 'Second',
          data: makeXCompetitorDocument({ signals: makeSignals('Price', ' privacy ') }),
        }),
        makeXCompetitorData({
          name: 'First',
          data: makeXCompetitorDocument({ signals: makeSignals(' Privacy ', 'Free limit') }),
        }),
      ],
      documents: [
        makeXRoundDocument({
          kind: XRoundDocumentKind.CATEGORY,
          data: makeXCategoryDocument({ signals: makeSignals('Export', 'PRICE') }),
        }),
        makeXRoundDocument({
          kind: XRoundDocumentKind.CREATORS,
          data: makeXCreatorsDocument({ signals: makeSignals('Accuracy') }),
        }),
      ],
    })

    expect(topics).toEqual(['Privacy', 'Free limit', 'Price', 'Accuracy', 'Export'])
  })

  it('is empty without signals', () => {
    expect(
      listXSignalTopics({ expectedCompetitors: [], competitors: [], documents: [] }),
    ).toEqual([])
  })
})
