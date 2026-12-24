import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import type { XPost, XSignal } from '@/api/models/x-competitor'
import type { XCategoryDocument, XCreatorsDocument } from '@/api/models/x-round-document'
import {
  buildCompetitor,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { summarizeXCollection } from '@/pages/x/utils/x-collection'

const COLLECTED_AT = '2026-12-10T12:00:00.000Z'

function buildDocument(postsSeen: number, signals: number) {
  return {
    collectedAt: COLLECTED_AT,
    limits: { postsSeen, notes: null, missing: [] },
    signals: Array.from({ length: signals }, () => ({}) as XSignal),
  }
}

describe('summarizeXCollection', () => {
  it('adds up what every saved document saw and recorded', () => {
    const competitor = buildCompetitor({
      ...buildDocument(100, 2),
      posts: [{} as XPost, {} as XPost, {} as XPost],
    })
    const round = buildRound({
      competitors: [competitor],
      creators: buildDocument(40, 1) as unknown as XCreatorsDocument,
      category: buildDocument(10, 4) as unknown as XCategoryDocument,
      synthesis: buildSynthesis(),
    })

    const summary = summarizeXCollection(round)

    expect(summary).toMatchObject({ postsSeen: 150, competitorPosts: 3, signals: 7 })
    expect(summary.entries.map((entry) => entry.label)).toEqual([
      'tl;dv',
      'Criadores',
      'Categoria',
      'Síntese',
    ])
  })

  it('lists only the stages that did not finish, in reading order', () => {
    const stages = buildStages(XStageStatus.DONE, {
      [XStage.PEOPLE]: XStageStatus.NOT_STARTED,
      [XStage.BEST]: XStageStatus.INTERRUPTED,
    })
    const round = buildRound({ competitors: [buildCompetitor({ stages })] })

    expect(summarizeXCollection(round).entries[0].openStages).toEqual([
      { stage: XStage.BEST, status: XStageStatus.INTERRUPTED },
      { stage: XStage.PEOPLE, status: XStageStatus.NOT_STARTED },
    ])
  })

  it('counts nothing when no document was saved', () => {
    expect(summarizeXCollection(buildRound())).toEqual({
      postsSeen: 0,
      competitorPosts: 0,
      signals: 0,
      entries: [],
    })
  })
})
