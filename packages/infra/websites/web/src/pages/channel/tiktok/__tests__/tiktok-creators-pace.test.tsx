import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokBrandMentionAnswer,
  type TiktokCreator,
  type TiktokPagesStudy,
  type TiktokPost,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokRoundData,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  describeCreatorDisclosures,
  describeCutNote,
  describeLeadVideo,
  describePaceFinding,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { listPacedCreators } from '@/pages/channel/tiktok/components/chapters/creators/utils/list-paced-creators'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { measureProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { listCreatorReadings } from '@/pages/channel/tiktok/utils/creator-readings'
import { PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import {
  describeLastPost,
  describeMedianBase,
  describeStandstill,
} from '@/pages/channel/tiktok/utils/describe-readings'

const TERM = 'ata de reunião'
const SEARCH_ITEM = 1
const FIRST_PROFILE_ITEM = 101
const WEEKLY_DAYS = [
  '2026-10-03',
  '2026-10-10',
  '2026-10-17',
  '2026-10-24',
  '2026-10-31',
  '2026-11-07',
  '2026-11-14',
  '2026-11-21',
  '2026-11-28',
  '2026-12-05',
  '2026-12-12',
  '2026-12-19',
]
const EVERY_WEEK = [...WEEKLY_DAYS, '2026-12-20']
const OLD_DAY = ['2026-06-10']

type CreatorSpec = {
  account: string
  country?: string
  postDays?: string[]
  isSaved?: boolean
  videoTotal?: number
  followers?: string
  brands?: string[]
  overrides?: Partial<TiktokPost>
}

function listPosts({ account, postDays = OLD_DAY, brands = ['tl;dv'], overrides }: CreatorSpec, index: number) {
  return postDays.map((day, position) =>
    makeTiktokPost({
      videoId: makeVideoId(`${day}T15:00:00Z`, index * 100 + position + 1),
      account,
      seenIn: [FIRST_PROFILE_ITEM + index],
      brandMentions: brands.map((brand) => ({ brand, about: TiktokBrandMentionAnswer.YES, reason: 'cita' })),
      ...overrides,
    }),
  )
}

function makeCreatorsStudy(specs: CreatorSpec[]): TiktokPagesStudy {
  const posts = specs.map(listPosts)
  const items = [SEARCH_ITEM, ...specs.map((_, index) => FIRST_PROFILE_ITEM + index)]

  return makeTiktokPages({
    pages: items.map((item) => makeTiktokSavedPage({ item })),
    profiles: specs.flatMap(({ account, postDays = OLD_DAY, isSaved = true, videoTotal, followers }, index) =>
      isSaved
        ? [
            makeTiktokProfile({
              item: FIRST_PROFILE_ITEM + index,
              owner: { creator: true },
              account,
              followers,
              videoTotal: videoTotal ?? postDays.length,
            }),
          ]
        : [],
    ),
    posts: posts.flat(),
    searches: [
      makeTiktokVideoSearch({
        item: SEARCH_ITEM,
        term: TERM,
        brand: 'tl;dv',
        videoIds: posts.flatMap((own) => own.map((post) => post.videoId)),
      }),
    ],
    insideVideos: specs.flatMap(({ country }, index) => {
      const latest = posts[index].at(-1)

      return country && latest ? [makeTiktokInsideVideo({ videoId: latest.videoId, country })] : []
    }),
  })
}

function makeData(study: TiktokPagesStudy, fromTool: TiktokCreator[] = []) {
  const { creators } = makeTiktokRoundData()

  return { scriptVersion: 2 as const, tiktokPages: study, creators: { ...creators, fromTool } }
}

function readCreators(specs: CreatorSpec[]) {
  const study = makeCreatorsStudy(specs)

  return listCreatorReadings(makeTiktokRoundData(makeData(study)), study)
}

describe('finding about the posting pace of creators', () => {
  it('says nothing was collected when there is no creator', () => {
    expect(describePaceFinding([])).toBe('não coletado: nenhum perfil de criador salvo')
  })

  it('says the pace is unknown when no profile was saved', () => {
    const specs = [1, 2, 3, 4, 5].map((index) => ({ account: `c${index}`, isSaved: false }))

    expect(describePaceFinding(readCreators(specs))).toBe(
      'Ainda não sabemos o ritmo de nenhum dos 5 criadores achados.',
    )
    expect(describePaceFinding(readCreators(specs.slice(0, 1)))).toBe(
      'Ainda não sabemos o ritmo do único criador achado.',
    )
  })

  it('counts the saved profiles group by group and names who posts the most', () => {
    const creators = readCreators([
      { account: 'ana', country: 'BR', postDays: EVERY_WEEK },
      { account: 'bob', country: 'US', postDays: ['2026-12-01'] },
      { account: 'carla', country: 'PT' },
      { account: 'dani' },
      { account: 'edu', isSaved: false },
    ])

    expect(describePaceFinding(creators)).toBe(
      'Perfis salvos: 1 do Brasil, 2 do exterior e 1 com país não confirmado. Quem mais publica é @ana: 1,1 post por semana, com post em 12 das últimas 12 semanas.',
    )
  })

  it('writes the plural from two posts a week and names an empty group', () => {
    const creators = readCreators([
      { account: 'ana', country: 'US', postDays: [...EVERY_WEEK, ...WEEKLY_DAYS] },
    ])

    expect(describePaceFinding(creators)).toBe(
      'Perfis salvos: nenhum do Brasil, 1 do exterior e nenhum com país não confirmado. Quem mais publica é @ana: 2,1 posts por semana, com post em 12 das últimas 12 semanas.',
    )
  })

  it('says no profile was read for the whole 84 days', () => {
    const creators = readCreators([{ account: 'ana', postDays: ['2026-12-01'], videoTotal: 50 }])

    expect(describePaceFinding(creators)).toBe(
      'Perfis salvos: nenhum do Brasil, nenhum do exterior e 1 com país não confirmado. Nenhum foi lido por 84 dias inteiros.',
    )
  })

  it('says nobody posted when every profile read for 84 days is still', () => {
    const creators = readCreators([{ account: 'ana' }])

    expect(describePaceFinding(creators)).toContain('Nenhum publicou nos últimos 84 dias lidos.')
  })
})

describe('creators that enter the pace table', () => {
  const specs = [
    ...['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8'].map((account) => ({ account, country: 'US' })),
    { account: 'z-sem-pais' },
    { account: 'z-brasil', country: 'BR' },
    { account: 'z-sem-perfil', isSaved: false },
  ]

  it('keeps eight saved profiles, Brazil first, and every creator without a profile', () => {
    const creators = readCreators(specs)
    const accounts = listPacedCreators(creators).map((creator) => creator.account)

    expect(accounts).toEqual(['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'z-brasil', 'z-sem-perfil'])
    expect(describeCutNote(creators)).toBe('Aqui entram 8 dos 10 perfis salvos, os do Brasil primeiro.')
  })

  it('has no note when eight profiles or fewer were saved', () => {
    expect(describeCutNote(readCreators(specs.slice(0, 8)))).toBeNull()
  })
})

describe('video that brought a creator and its paid notices', () => {
  it('names the brands, the search term, the opened video or the absence', () => {
    const [creator] = readCreators([{ account: 'ana', brands: ['tl;dv', 'Otter'] }])
    const video = creator.leadVideo!

    expect(describeLeadVideo(video)).toBe('vídeo sobre tl;dv e Otter')
    expect(describeLeadVideo({ ...video, brands: [] })).toBe(`vídeo da busca "${TERM}"`)
    expect(describeLeadVideo({ ...video, brands: [], terms: [] })).toBe('vídeo visto por dentro')
    expect(describeLeadVideo(null)).toBe('nenhum vídeo achado nas buscas')
  })

  it('counts the videos by paid notice and leaves empty situations out', () => {
    const [creator] = readCreators([{ account: 'ana' }])
    const video = creator.leadVideo!
    const withStatus = (status: PaidDisclosure) => ({ ...video, disclosure: { status, hashtag: null } })
    const { DECLARED, NOT_SEEN, NOT_CHECKED } = PaidDisclosure

    expect(describeCreatorDisclosures([DECLARED, NOT_SEEN, NOT_CHECKED].map(withStatus))).toBe(
      'declarada em 1 de 3 vídeos achados; sem aviso visto em 1; não conferida em 1',
    )
    expect(describeCreatorDisclosures([NOT_SEEN, NOT_SEEN, NOT_CHECKED].map(withStatus))).toBe(
      'sem aviso visto em 2 de 3 vídeos achados; não conferida em 1',
    )
    expect(describeCreatorDisclosures([withStatus(NOT_CHECKED)])).toBe('não conferida em 1 de 1 vídeo achado')
    expect(describeCreatorDisclosures([])).toBe('sem vídeo para conferir')
  })
})

describe('expandable row with a merged cell', () => {
  it('spans the merged cell and keeps the detail as wide as the table', async () => {
    render(
      <table>
        <tbody>
          <ExpandableRow label="Ficha" cells={['nome', { content: 'sem perfil', span: 4 }, 'vídeo']}>
            detalhe
          </ExpandableRow>
        </tbody>
      </table>,
    )

    expect(screen.getByRole('cell', { name: 'sem perfil' })).toHaveAttribute('colspan', '4')
    expect(screen.getByRole('cell', { name: 'nome' })).not.toHaveAttribute('colspan')

    await userEvent.click(screen.getByRole('button', { name: 'Ficha' }))

    expect(screen.getByRole('cell', { name: 'detalhe' })).toHaveAttribute('colspan', '7')
  })
})

describe('profile readings shared by the summary and the creators chapter', () => {
  it('describes the last post, the standstill and the median base of a profile', () => {
    const study = makeTiktokPages()
    const measured = measureProfile(study, study.profiles[0])!

    expect(describeLastPost(measured)).toMatch(/\d{4}/)
    expect(describeStandstill(measured)).toBeNull()
    expect(describeMedianBase(measured)).toBeNull()
  })
})
