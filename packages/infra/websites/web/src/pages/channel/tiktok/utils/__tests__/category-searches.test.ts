import { describeSearchFinding } from '@/pages/channel/tiktok/utils/describe-category-searches'
import { describe, expect, it } from 'vitest'
import {
  TiktokAccountConfirmation,
  TiktokQueryStatus,
  type TiktokPagesStudy,
  type TiktokQuery,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokRoundData,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  listCategorySearches,
  listRepeatedAccounts,
  listSearchReadDays,
} from '@/pages/channel/tiktok/utils/category-searches'
import { toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'

const FIRST = makeVideoId('2026-04-03T12:00:00Z', 1)
const SECOND = makeVideoId('2026-12-01T12:00:00Z', 2)
const THIRD = makeVideoId('2026-10-01T12:00:00Z', 3)

function dayOf(date: string): number {
  return toBrazilDay(Date.parse(date) / 1000)
}

function search(item: number, videoIds: string[], term = 'ata de reunião') {
  return makeTiktokVideoSearch({ item, term, brand: null, videoIds })
}

function post(videoId: string, account: string) {
  return makeTiktokPost({ videoId, account })
}

function read(overrides: Partial<TiktokPagesStudy>, queries: TiktokQuery[] = []) {
  const study = makeTiktokPages({ posts: [], searches: [], profiles: [], ...overrides })
  const data = makeTiktokRoundData({ scriptVersion: 2, tiktokPages: study, queries })

  return listCategorySearches(data, study)
}

describe('listCategorySearches', () => {
  it('lists the six planned searches when none was saved', () => {
    const searches = read({})

    expect(searches.map(({ item, term, language }) => [item, term, language])).toEqual([
      [19, 'ata de reunião', 'português'],
      [20, 'resumir reunião com IA', 'português'],
      [21, 'transcrever reunião', 'português'],
      [22, 'anotar reunião automaticamente', 'português'],
      [23, 'AI meeting notes', 'inglês'],
      [24, 'meeting transcription', 'inglês'],
    ])
    expect(searches.every(({ videos }) => videos === null)).toBe(true)
    expect(searches.every(({ absence }) => absence === 'não coletado')).toBe(true)
  })

  it('tells apart a search not saved, one with a reason and an empty one', () => {
    const searches = read({ searches: [search(21, [], 'transcrever reunião')] }, [
      { number: 20, status: TiktokQueryStatus.NOT_SEEN, reason: 'a página pediu captcha' },
      { number: 22, status: TiktokQueryStatus.DONE, reason: 'sobra' },
    ])

    expect(searches.slice(0, 4).map(({ videos, absence }) => [videos, absence])).toEqual([
      [null, 'não coletado'],
      [null, 'não coletado: a página pediu captcha'],
      [[], null],
      [null, 'não coletado'],
    ])
  })

  it('keeps the page order, without repeating a video, with its day and position', () => {
    const [first] = read({
      posts: [post(FIRST, 'ana'), post(SECOND, 'bia'), post(THIRD, 'caio')],
      searches: [search(19, [SECOND, FIRST, SECOND, THIRD])],
    })

    expect(first.videos?.map(({ post, position, day }) => [post.videoId, position, day])).toEqual([
      [SECOND, 1, dayOf('2026-12-01T12:00:00Z')],
      [FIRST, 2, dayOf('2026-04-03T12:00:00Z')],
      [THIRD, 3, dayOf('2026-10-01T12:00:00Z')],
    ])
  })

  it('leaves brand searches out', () => {
    const searches = read({
      posts: [post(FIRST, 'ana')],
      searches: [makeTiktokVideoSearch({ item: 7, brand: 'tl;dv', videoIds: [FIRST] })],
    })

    expect(searches).toHaveLength(6)
    expect(searches.every(({ videos }) => videos === null)).toBe(true)
  })

  it('puts a category search of another item at the end, without a language', () => {
    const searches = read({ searches: [search(30, [], 'reunião online')] })

    expect(searches).toHaveLength(7)
    expect(searches.at(-1)).toMatchObject({ item: 30, term: 'reunião online', language: null })
  })

  it('shows the saved term, without a language when it differs from the planned one', () => {
    const searches = read({
      searches: [search(19, [], 'pauta de reunião'), search(23, [], 'ai meeting notes')],
    })

    expect(searches[0]).toMatchObject({ term: 'pauta de reunião', language: null })
    expect(searches[4]).toMatchObject({ term: 'ai meeting notes', language: 'inglês' })
  })

  it('names the brand of an account, warning when the account is not confirmed', () => {
    const [first] = read({
      posts: [post(FIRST, 'TLDV.io'), post(SECOND, 'otter.ai'), post(THIRD, 'ana')],
      profiles: [
        makeTiktokProfile({ account: 'tldv.io' }),
        makeTiktokProfile({
          item: 2,
          owner: { brand: 'Otter' },
          account: 'otter.ai',
          confirmation: TiktokAccountConfirmation.UNCONFIRMED,
        }),
        makeTiktokProfile({ item: 3, owner: { creator: true }, account: 'ana' }),
      ],
      searches: [search(19, [FIRST, SECOND, THIRD])],
    })

    expect(first.videos?.map(({ brand }) => brand)).toEqual([
      { name: 'tl;dv', isUnconfirmed: false },
      { name: 'Otter', isUnconfirmed: true },
      null,
    ])
  })
})

describe('repeated accounts and the finding line', () => {
  function savedSearches(...accountLists: string[][]) {
    const ids = accountLists.map((accounts, list) =>
      accounts.map((_, index) => makeVideoId('2026-05-05T12:00:00Z', list * 100 + index)),
    )

    return read({
      posts: accountLists.flatMap((accounts, list) =>
        accounts.map((account, index) => post(ids[list][index], account)),
      ),
      searches: ids.map((videoIds, index) => search(19 + index, videoIds)),
    })
  }

  it('counts each search once and orders by total and then by name', () => {
    const searches = savedSearches(['zeca', 'zeca', 'bia', 'ana'], ['zeca', 'Bia', 'ana'], ['zeca'])

    expect(listRepeatedAccounts(searches)).toEqual([
      { account: 'zeca', brand: null, searchTotal: 3 },
      { account: 'ana', brand: null, searchTotal: 2 },
      { account: 'bia', brand: null, searchTotal: 2 },
    ])
  })

  it.each([
    ['none saved', [], 'Ainda não sabemos quem aparece na busca: nenhuma das 6 buscas foi coletada.'],
    ['one account on top', [['ana'], ['ana', 'bia'], ['ana']], 'Quem mais aparece é @ana, em 3 das 3 buscas salvas.'],
    ['a tie', [['ana', 'bia'], ['bia', 'ana']], 'Quem mais aparece são @ana e @bia, em 2 das 2 buscas salvas.'],
    ['a tie of four', [['d', 'c', 'b', 'a'], ['a', 'b', 'c', 'd']], 'Quem mais aparece são @a, @b, @c e mais 1 conta, em 2 buscas cada, das 2 salvas.'],
    ['a tie of five', [['a', 'b', 'c', 'd', 'e'], ['a', 'b', 'c', 'd', 'e']], 'Quem mais aparece são @a, @b, @c e mais 2 contas, em 2 buscas cada, das 2 salvas.'],
    ['nobody repeats', [['ana'], ['bia']], 'Nenhuma conta aparece em mais de uma das 2 buscas salvas.'],
    ['one saved', [['ana']], 'Só 1 das 6 buscas foi salva; ainda não dá para ver quem se repete.'],
    ['all empty', [[], []], 'Nenhum vídeo achado nas 2 buscas salvas.'],
    ['the only one empty', [[]], 'Nenhum vídeo achado na única busca salva.'],
  ])('writes the finding for %s', (_, accountLists, finding) => {
    expect(describeSearchFinding(savedSearches(...(accountLists as string[][])))).toBe(finding)
  })

  it.each([
    [TiktokAccountConfirmation.CONFIRMED, '@otter.ai (marca Otter)'],
    [TiktokAccountConfirmation.UNCONFIRMED, '@otter.ai (marca Otter, conta não confirmada)'],
  ])('cites the brand of the most seen account when it is %s', (confirmation, mention) => {
    const profile = makeTiktokProfile({ owner: { brand: 'Otter' }, account: 'otter.ai', confirmation })
    const searches = read({
      posts: [post(FIRST, 'otter.ai'), post(SECOND, 'otter.ai')],
      profiles: [profile],
      searches: [search(19, [FIRST]), search(20, [SECOND])],
    })

    expect(describeSearchFinding(searches)).toBe(`Quem mais aparece é ${mention}, em 2 das 2 buscas salvas.`)
  })

  it('reads the days from the pages of the saved searches only', () => {
    const study = makeTiktokPages({
      pages: [
        makeTiktokSavedPage({ item: 7, readAt: '2026-01-01T12:00:00Z' }),
        makeTiktokSavedPage({ item: 19, readAt: '2026-12-20T12:00:00Z' }),
      ],
      searches: [search(19, [])],
    })
    const searches = listCategorySearches(makeTiktokRoundData({ scriptVersion: 2, tiktokPages: study }), study)

    expect(listSearchReadDays(study, searches)).toEqual([dayOf('2026-12-20T12:00:00Z')])
  })
})
