import {
  makeTiktokRound,
  makeTiktokRoundData,
} from '@domain/competitor-analysis/application/__tests__/factories/tiktok-round'
import {
  TiktokRoundStatus,
  countDoneTiktokQueries,
  getTiktokRoundStatus,
  listMissingTiktokQueries,
  listTiktokBlockCoverage,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round'
import { TiktokQueryStatus } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { describe, expect, it } from 'vitest'

describe('TiktokRound', () => {
  it('is complete when the 33 queries were done', () => {
    const round = makeTiktokRound()

    expect(getTiktokRoundStatus(round)).toBe(TiktokRoundStatus.COMPLETE)
    expect(countDoneTiktokQueries(round)).toBe(33)
    expect(listMissingTiktokQueries(round)).toEqual([])
  })

  it('is partial and reports the missing queries and the coverage of each block', () => {
    const data = makeTiktokRoundData()
    const round = makeTiktokRound({ data: { ...data, queries: data.queries.slice(0, 16) } })

    expect(getTiktokRoundStatus(round)).toBe(TiktokRoundStatus.PARTIAL)
    expect(listMissingTiktokQueries(round)).toEqual(
      Array.from({ length: 17 }, (_, offset) => offset + 17),
    )
    expect(listTiktokBlockCoverage(round)).toEqual([
      { block: 'TikTok One', done: 16, total: 16 },
      { block: 'Biblioteca Comercial', done: 0, total: 7 },
      { block: 'Creative Center', done: 0, total: 6 },
      { block: 'Creator Search Insights', done: 0, total: 4 },
    ])
  })

  it('does not count a query that could not be seen as done nor as missing', () => {
    const data = makeTiktokRoundData()
    const [first, ...others] = data.queries
    const notSeen = { ...first, status: TiktokQueryStatus.NOT_SEEN, reason: 'blocked' }
    const round = makeTiktokRound({ data: { ...data, queries: [notSeen, ...others] } })

    expect(getTiktokRoundStatus(round)).toBe(TiktokRoundStatus.COMPLETE)
    expect(countDoneTiktokQueries(round)).toBe(32)
  })
})
