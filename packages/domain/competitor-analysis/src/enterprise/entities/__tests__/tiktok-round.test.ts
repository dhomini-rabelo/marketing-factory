import {
  makeTiktokQueries,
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

  it('is complete with the 51 items of the second script', () => {
    const data = makeTiktokRoundData({ scriptVersion: 2, queries: makeTiktokQueries(51) })
    const round = makeTiktokRound({ data })

    expect(getTiktokRoundStatus(round)).toBe(TiktokRoundStatus.COMPLETE)
    expect(countDoneTiktokQueries(round)).toBe(51)
    expect(listMissingTiktokQueries(round)).toEqual([])
  })

  it('reports the missing items and the eight blocks of a partial round of the second script', () => {
    const data = makeTiktokRoundData({ scriptVersion: 2, queries: makeTiktokQueries(20) })
    const round = makeTiktokRound({ data })

    expect(getTiktokRoundStatus(round)).toBe(TiktokRoundStatus.PARTIAL)
    expect(listMissingTiktokQueries(round)).toEqual(
      Array.from({ length: 31 }, (_, offset) => offset + 21),
    )
    expect(listTiktokBlockCoverage(round)).toEqual([
      { block: 'Perfis das marcas', done: 6, total: 6 },
      { block: 'Buscas de marca', done: 12, total: 12 },
      { block: 'Buscas da categoria', done: 2, total: 6 },
      { block: 'Vídeos por dentro', done: 0, total: 12 },
      { block: 'Perfis de criadores', done: 0, total: 8 },
      { block: 'Anúncios do Brasil e dos EUA', done: 0, total: 2 },
      { block: 'Temas buscados no Brasil', done: 0, total: 4 },
      { block: 'Anúncios da tl;dv', done: 0, total: 1 },
    ])
  })

  it('reads each round by its own script when they are read in sequence', () => {
    const oldRound = makeTiktokRound()
    const newRound = makeTiktokRound({
      data: makeTiktokRoundData({ scriptVersion: 2, queries: makeTiktokQueries(51) }),
    })
    const read = (round: typeof oldRound) => ({
      done: countDoneTiktokQueries(round),
      missing: listMissingTiktokQueries(round).length,
      blocks: listTiktokBlockCoverage(round).map(({ total }) => total),
    })
    const oldReading = { done: 33, missing: 0, blocks: [16, 7, 6, 4] }

    expect(read(oldRound)).toEqual(oldReading)
    expect(read(newRound)).toEqual({ done: 51, missing: 0, blocks: [6, 12, 6, 12, 8, 2, 4, 1] })
    expect(read(oldRound)).toEqual(oldReading)
  })
})
