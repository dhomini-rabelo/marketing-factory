import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokBrandMentionAnswer,
  type TiktokCreator,
  type TiktokPagesStudy,
  type TiktokPost,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokRoundData,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { CreatorsPace } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace'
import { CreatorsSection } from '@/pages/channel/tiktok/components/chapters/creators/creators-section'
import {
  describeCreatorDisclosures,
  describeCutNote,
  describeLeadVideo,
  describePaceFinding,
  describePaceHighlights,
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

  it('counts the saved profiles group by group and highlights one account in each group', () => {
    const creators = readCreators([
      { account: 'ana', country: 'BR', postDays: EVERY_WEEK },
      { account: 'bob', country: 'US', postDays: ['2026-12-01'] },
      { account: 'carla', country: 'PT' },
      { account: 'dani' },
      { account: 'edu', isSaved: false },
    ])

    expect(describePaceFinding(creators)).toBe(
      'Perfis salvos: 1 do Brasil, 2 do exterior e 1 com país não confirmado.',
    )
    expect(describePaceHighlights(creators)).toEqual([
      'Brasil (1 perfil lido por 84 dias inteiros, nenhum fora): quem mais publica é @ana, 1,1 post por semana, com post em 12 das últimas 12 semanas.',
      'Exterior (2 perfis lidos por 84 dias inteiros, nenhum fora): quem mais publica é @bob, 0,1 post por semana, com post em 1 das últimas 12 semanas.',
      'País não confirmado (1 perfil lido por 84 dias inteiros, nenhum fora): o perfil lido não publicou nesses 84 dias.',
    ])
  })

  it('writes the plural from two posts a week and names an empty group', () => {
    const creators = readCreators([
      { account: 'ana', country: 'US', postDays: [...EVERY_WEEK, ...WEEKLY_DAYS] },
    ])

    expect(describePaceFinding(creators)).toBe(
      'Perfis salvos: nenhum do Brasil, 1 do exterior e nenhum com país não confirmado.',
    )
    expect(describePaceHighlights(creators)).toEqual([
      'Exterior (1 perfil lido por 84 dias inteiros, nenhum fora): quem mais publica é @ana, 2,1 posts por semana, com post em 12 das últimas 12 semanas.',
    ])
  })

  it('says how many profiles stayed out of the comparison', () => {
    const creators = readCreators([
      { account: 'lenta', postDays: ['2026-06-10', '2026-12-01'] },
      { account: 'rapida', postDays: ['2026-11-20', '2026-12-20'], videoTotal: 900 },
    ])

    expect(describePaceHighlights(creators)).toEqual([
      'País não confirmado (1 perfil lido por 84 dias inteiros, 1 fora): quem mais publica é @lenta, 0,1 post por semana, com post em 1 das últimas 12 semanas.',
    ])
  })

  it('never says nobody posted about a profile it did not read for 84 days', () => {
    const creators = readCreators([
      { account: 'parada' },
      { account: 'quieta' },
      { account: 'rapida', postDays: ['2026-11-20', '2026-12-20'], videoTotal: 900 },
    ])

    expect(describePaceHighlights(creators)).toEqual([
      'País não confirmado (2 perfis lidos por 84 dias inteiros, 1 fora): nenhum dos perfis lidos publicou nesses 84 dias.',
    ])
  })

  it('says no profile was read for the whole 84 days', () => {
    const creators = readCreators([{ account: 'ana', postDays: ['2026-12-01'], videoTotal: 50 }])

    expect(describePaceHighlights(creators)).toEqual([
      'País não confirmado (nenhum perfil lido por 84 dias inteiros, 1 fora): sem destaque.',
    ])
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
    expect(describeLeadVideo(null, false)).toBe('não coletado: nenhuma busca salva')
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

const NOTE = makeTiktokCreator({ handle: '@Ana', type: 'professora', reason: 'ensina a anotar reunião' })
const TABLE = 'Criadores com ritmo'

function renderPace(specs: CreatorSpec[], fromTool: TiktokCreator[] = []) {
  return renderTiktokRound(<CreatorsPace />, { data: makeData(makeCreatorsStudy(specs), fromTool) })
}

function findRow(account: string) {
  return screen.getByRole('button', { name: `Ficha de @${account}` }).closest('tr')!
}

function readCells(account: string) {
  return within(findRow(account))
    .getAllByRole('cell')
    .map((cell) => cell.textContent)
}

async function openDetail(account: string) {
  await userEvent.click(screen.getByRole('button', { name: `Ficha de @${account}` }))

  const detail = findRow(account).nextElementSibling as HTMLElement
  const terms = within(detail).getAllByRole('term')

  return Object.fromEntries(terms.map((term) => [term.textContent, term.nextElementSibling?.textContent]))
}

describe('pace table of the creators chapter', () => {
  it('lists Brazil, abroad and unconfirmed apart, without adding them up', () => {
    renderPace([
      { account: 'ana', country: 'BR' },
      { account: 'bob', country: 'US' },
      { account: 'carla' },
    ])

    expect(screen.getAllByRole('table').map((table) => table.getAttribute('aria-label'))).toEqual([
      `${TABLE}: Brasil`,
      `${TABLE}: Exterior`,
      `${TABLE}: País não confirmado`,
    ])
    expect(screen.getByText(/perfis salvos do TikTok\. A contagem para na véspera da leitura\./)).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('3 criadores')
  })

  it('writes why a group has no table', () => {
    renderPace([{ account: 'bob', country: 'US' }])

    expect(screen.getByText('nenhum criador do Brasil com perfil salvo ou vídeo sobre as marcas')).toBeInTheDocument()
    expect(screen.getByText('nenhum criador com país por confirmar')).toBeInTheDocument()
    expect(screen.queryByText('nenhum criador do exterior com perfil salvo ou vídeo sobre as marcas')).not.toBeInTheDocument()
  })

  it('writes why nobody is abroad', () => {
    renderPace([{ account: 'ana', country: 'BR' }])

    expect(screen.getByText('nenhum criador do exterior com perfil salvo ou vídeo sobre as marcas')).toBeInTheDocument()
  })

  it('shows only the sentence when there is no creator', () => {
    renderPace([])

    expect(screen.getByText('não coletado: nenhum perfil de criador salvo')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByText(/nenhum criador/)).not.toBeInTheDocument()
  })

  it('fills the columns of a saved profile', () => {
    renderPace([{ account: 'ana', country: 'BR', postDays: EVERY_WEEK, followers: '450300' }], [NOTE])

    const [account, followers, pace, median, lastPost, video] = readCells('ana')

    expect(account).toBe('@anaBrasil · professora')
    expect(followers).toBe('450.300')
    expect(pace).toBe('1,128 dias: 5 · 84 dias: 13')
    expect(median).toBe('cerca de 1.200')
    expect(lastPost).toContain('2026')
    expect(video).toBe('vídeo sobre tl;dv')
    expect(screen.getByRole('link', { name: '@ana' })).toHaveAttribute('href', 'https://www.tiktok.com/@ana')
    expect(screen.getByRole('link', { name: 'vídeo sobre tl;dv' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://www.tiktok.com/@ana/video/'),
    )
  })

  it('says how far the profile was read instead of a number for an uncovered window', () => {
    renderPace([{ account: 'ana', postDays: ['2026-12-01'], videoTotal: 50 }])

    const [account, followers, pace] = readCells('ana')

    expect(account).toBe('@anapaís não confirmado · tipo não anotado')
    expect(followers).toBe('sem dado')
    expect(pace).toBe('sem número28 dias: lido desde 01/12 · 84 dias: lido desde 01/12')
  })

  it('tells how long a still account has been without posting', () => {
    renderPace([{ account: 'ana' }])

    const [, , pace, , lastPost] = readCells('ana')

    expect(pace).toBe('028 dias: 0 · 84 dias: 0')
    expect(lastPost).toMatch(/2026parada há \d+ dias/)
  })

  it('keeps the video of a creator whose profile was not saved', async () => {
    renderPace([{ account: 'edu', isSaved: false }])

    expect(readCells('edu').slice(1, 3)).toEqual(['não coletado: perfil não salvo', 'vídeo sobre tl;dv'])
    expect(within(findRow('edu')).getByText('não coletado: perfil não salvo')).toHaveAttribute(
      'class',
      expect.stringContaining('italic'),
    )
    await expect(openDetail('edu')).resolves.toMatchObject({
      'Leitura do perfil': 'não coletado: perfil não salvo',
    })
  })

  it('opens the full file of a creator', async () => {
    const study = makeCreatorsStudy([{ account: 'ana', country: 'BR', postDays: EVERY_WEEK }])
    const sheet = { ...makeTiktokContentSheet(), tone: { other: 'bem-humorado' } }
    const insideVideos = study.insideVideos.map((inside) => ({ ...inside, sheet, opening: 'Anota tudo?' }))

    renderTiktokRound(<CreatorsPace />, { data: makeData({ ...study, insideVideos }, [NOTE]) })

    const detail = await openDetail('ana')

    expect(detail['Por que falar com ele']).toBe('ensina a anotar reunião (hipótese)')
    expect(detail['Marcas de que já falou']).toBe('tl;dv')
    expect(detail['Publi']).toBe('sem aviso visto em 1 de 13 vídeos achados; não conferida em 12')
    expect(detail['Vídeo']).toMatch(
      /2026 · cerca de 1,2\smil visualizações · tema: Produtividade \(hipótese\) · formato: Demonstração \(hipótese\)$/,
    )
    expect(detail['Tom e abertura']).toBe('bem-humorado · “Anota tudo?”')
    expect(detail['Leitura do perfil']).toMatch(
      /^lido em .+2026 · 28 dias: de .+ a .+ · 84 dias: de .+ a .+ · 13 vídeos lidos$/,
    )
  })

  it('writes each absence in the file of a creator', async () => {
    const overrides = {
      views: { missing: 'sem dado' },
      theme: { missing: 'não anotado' },
      format: { missing: 'não anotado' },
    }

    renderPace([{ account: 'ana', overrides }])

    const detail = await openDetail('ana')

    expect(detail['Por que falar com ele']).toBe('motivo não anotado')
    expect(detail['Vídeo']).toMatch(
      /visualizações: sem dado · tema não classificado · formato não classificado$/,
    )
    expect(detail['Tom e abertura']).toBe('vídeo não visto por dentro')
    expect(detail['Leitura do perfil']).toMatch(/1 vídeo lido$/)
  })

  it('writes the absences of a creator without any video', async () => {
    renderPace([], [NOTE])

    expect(readCells('Ana').at(-2)).toBe('nenhum vídeo achado nas buscas')

    const detail = await openDetail('Ana')

    expect(detail['Marcas de que já falou']).toBe('nenhum vídeo lido')
    expect(detail['Publi']).toBe('sem vídeo para conferir')
    expect(detail['Vídeo']).toBe('nenhum vídeo achado nas buscas')
    expect(detail['Tom e abertura']).toBe('vídeo não visto por dentro')
  })

  it('shows five creators of a group and the rest on demand', async () => {
    renderPace([1, 2, 3, 4, 5, 6, 7].map((index) => ({ account: `c${index}`, country: 'BR' })))

    expect(screen.getAllByRole('button', { name: /^Ficha de/ })).toHaveLength(5)

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 2' }))

    expect(screen.getAllByRole('button', { name: /^Ficha de/ })).toHaveLength(7)
  })

  it('warns that only eight saved profiles entered', () => {
    renderPace([1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => ({ account: `c${index}`, country: 'BR' })))

    expect(
      screen.getByText('Aqui entram 8 dos 9 perfis salvos, os do Brasil primeiro.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/^Perfis salvos: 9 do Brasil/)).toBeInTheDocument()
    expect(screen.getByText(/^Brasil \(9 perfis lidos por 84 dias inteiros, nenhum fora\)/)).toBeInTheDocument()
  })

  it('says the saved profiles of a group did not fit the table', () => {
    renderPace([
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((index) => ({ account: `c${index}`, country: 'BR' })),
      { account: 'bob', country: 'US' },
    ])

    expect(screen.getByText('os perfis salvos deste grupo não couberam na tabela')).toBeInTheDocument()
  })

  it('reads the period of the file only when the profile covers it', async () => {
    renderPace([{ account: 'ana', postDays: ['2026-12-01'], videoTotal: 50 }])

    const detail = await openDetail('ana')

    expect(detail['Leitura do perfil']).toMatch(
      /^lido em .+ · 28 dias: lido desde 01\/12 · 84 dias: lido desde 01\/12 · 1 vídeo lido$/,
    )
  })

  it('tells apart videos never classified from videos that name no brand', async () => {
    const no = [{ brand: 'tl;dv', about: TiktokBrandMentionAnswer.NO, reason: 'não cita' }]
    const unknown = [{ brand: 'tl;dv', about: TiktokBrandMentionAnswer.UNKNOWN, reason: 'sem fala' }]

    renderPace([
      { account: 'ana', overrides: { brandMentions: undefined } },
      { account: 'bia', overrides: { brandMentions: no } },
      { account: 'cris', overrides: { brandMentions: unknown } },
    ])

    await expect(openDetail('ana')).resolves.toMatchObject({
      'Marcas de que já falou': 'marcas não classificadas nos vídeos lidos',
    })
    await expect(openDetail('bia')).resolves.toMatchObject({ 'Marcas de que já falou': 'nenhuma nos vídeos lidos' })
    await expect(openDetail('cris')).resolves.toMatchObject({ 'Marcas de que já falou': 'não deu para saber' })
  })

  it('says how many videos were classified when some were not', async () => {
    const study = makeCreatorsStudy([{ account: 'ana', postDays: ['2026-12-01', '2026-12-02'] }])
    const no = [{ brand: 'tl;dv', about: TiktokBrandMentionAnswer.NO, reason: 'não cita' }]
    const posts = study.posts.map((post, index) => ({ ...post, brandMentions: index === 0 ? no : undefined }))

    renderTiktokRound(<CreatorsPace />, { data: makeData({ ...study, posts }) })

    await expect(openDetail('ana')).resolves.toMatchObject({
      'Marcas de que já falou': 'nenhuma em 1 vídeo classificado, de 2 lidos',
    })
  })

  it('says no search was saved instead of no video found in the searches', () => {
    const study = makeCreatorsStudy([{ account: 'ana' }])

    renderTiktokRound(<CreatorsPace />, { data: makeData({ ...study, searches: [] }) })

    expect(readCells('ana').at(-2)).toBe('não coletado: nenhuma busca salva')
  })
})

describe('pace table inside the creators chapter', () => {
  it('sits after who repeats and before what was read outside, with its shortcut', () => {
    const data = makeData(
      makeCreatorsStudy([{ account: 'ana', postDays: ['2026-12-01', '2026-12-02'] }]),
    )

    renderTiktokRound(<CreatorsSection />, { data })

    const shortcuts = screen.getAllByRole('button').map((button) => button.textContent)
    const parts = [...document.querySelectorAll('[id^="criadores-"]')].map((part) => part.id)

    expect(shortcuts.indexOf('Criadores com ritmo')).toBe(shortcuts.indexOf('Lido fora do TikTok') - 1)
    expect(parts.indexOf('criadores-ritmo')).toBe(parts.indexOf('criadores-fora') - 1)
    expect(parts.indexOf('criadores-ritmo')).toBeGreaterThan(parts.indexOf('criadores-frequencia'))
  })

  it('stays out of a round without a script version', () => {
    renderTiktokRound(<CreatorsSection />)

    expect(document.querySelector('#criadores-ritmo')).toBeNull()
    expect(screen.queryByText('Criadores com ritmo')).not.toBeInTheDocument()
  })
})

const SECOND_TERM = 'ata de reunião review'
const EXAMPLE_NOTE = makeTiktokCreator({
  handle: '@ana',
  type: 'professora',
  reason: 'publica toda semana',
  evidence: { origin: 'example', statement: 'inventado' },
})

function addSearch(study: TiktokPagesStudy, term: string): TiktokPagesStudy {
  const [first] = study.searches

  return {
    ...study,
    searches: [...study.searches, makeTiktokVideoSearch({ ...first, item: first.item + 1, term })],
  }
}

function makeNote(handle: string, type: string) {
  return makeTiktokCreator({ handle: `@${handle}`, type, evidence: makeTiktokAnnotationEvidence() })
}

function findTypesPart(): HTMLElement {
  return screen.getByRole('region', { name: 'Tipos de criador que falam da categoria' })
}

function findTypesGroup(label: string): HTMLElement {
  return within(findTypesPart()).getByText(label).parentElement as HTMLElement
}

function listLines(element: HTMLElement): (string | null)[] {
  return within(element).getAllByRole('listitem').map((line) => line.textContent)
}

describe('creators from Brazil found in the searches', () => {
  it('says at least how many were found and with which term', () => {
    renderPace([
      { account: 'ana', country: 'BR' },
      { account: 'bob', country: 'US' },
    ])

    expect(
      screen.getByText('Criadores do Brasil achados: pelo menos 1, com o termo "ata de reunião".'),
    ).toBeInTheDocument()
  })

  it('names every term that brought one, below the finding and never the written total', () => {
    const study = addSearch(makeCreatorsStudy([{ account: 'ana', country: 'BR' }]), SECOND_TERM)
    const data = makeData(study)

    renderTiktokRound(<CreatorsPace />, {
      data: { ...data, creators: { ...data.creators, foundInBrazil: 8, searchedWords: ['escrita'] } },
    })

    const line = screen.getByText(
      'Criadores do Brasil achados: pelo menos 1, com os termos "ata de reunião" e "ata de reunião review".',
    )

    expect(line.previousElementSibling?.previousElementSibling).toHaveTextContent(/^Perfis salvos: 1 do Brasil/)
    expect(document.getElementById('criadores-ritmo')).not.toHaveTextContent('escrita')
    expect(screen.queryByText(/Criadores do Brasil achados: 8/)).not.toBeInTheDocument()
  })

  it('says where the creators of Brazil without a row appeared', () => {
    const study = makeCreatorsStudy([
      { account: 'ana', country: 'BR', isSaved: false },
      { account: 'bob', country: 'US' },
    ])
    const searches = study.searches.map((search) => ({ ...search, brand: null }))

    renderTiktokRound(<CreatorsPace />, { data: makeData({ ...study, searches }) })

    expect(screen.getByText('nenhum criador do Brasil com perfil salvo ou vídeo sobre as marcas')).toBeInTheDocument()
    expect(screen.getByText('o achado só apareceu nas buscas da categoria, em Conteúdo')).toBeInTheDocument()
  })

  it('does not point to the category searches an account that came from a brand search', () => {
    const no = [{ brand: 'tl;dv', about: TiktokBrandMentionAnswer.NO, reason: 'não cita' }]

    renderPace([
      { account: 'ana', country: 'BR', isSaved: false, overrides: { brandMentions: no } },
      { account: 'bel', country: 'BR' },
    ])

    expect(screen.getByText('o outro apareceu nas buscas, sem vídeo sobre as marcas')).toBeInTheDocument()
  })

  it('has no line about the others when every creator of Brazil has a row', () => {
    renderPace([{ account: 'ana', country: 'BR' }])

    expect(document.getElementById('criadores-ritmo')).not.toHaveTextContent('nas buscas, sem')
    expect(document.getElementById('criadores-ritmo')).not.toHaveTextContent('em Conteúdo')
  })

  it('says when no search has a creator with confirmed Brazil', () => {
    renderPace([{ account: 'bob', country: 'US' }])

    expect(
      screen.getByText('Nenhum criador do Brasil com país confirmado nas buscas salvas.'),
    ).toBeInTheDocument()
  })

  it('says nothing was collected when no search was saved', () => {
    const study = makeCreatorsStudy([{ account: 'ana', country: 'BR' }])

    renderTiktokRound(<CreatorsPace />, { data: makeData({ ...study, searches: [] }) })

    expect(
      screen.getByText('Criadores do Brasil: não coletado, nenhuma busca do TikTok salva.'),
    ).toBeInTheDocument()
  })
})

describe('creator types in the pace part', () => {
  it('counts each type inside its own group, without adding them up', () => {
    renderPace(
      [
        { account: 'ana', country: 'BR' },
        { account: 'bia', country: 'BR' },
        { account: 'bob', country: 'US' },
      ],
      [makeNote('ana', 'professor de produtividade'), makeNote('bob', 'professor de produtividade')],
    )

    expect(
      within(findTypesPart()).getByText('Tipos de criador que falam da categoria'),
    ).toBeInTheDocument()
    expect(listLines(findTypesGroup('Brasil'))).toEqual([
      'professor de produtividade: 1 de 2 criadores',
      '1 criador sem tipo anotado',
    ])
    expect(listLines(findTypesGroup('Exterior'))).toEqual([
      'professor de produtividade: 1 de 1 criador',
    ])
    expect(within(findTypesPart()).queryByText('País não confirmado')).not.toBeInTheDocument()
    expect(findTypesPart()).not.toHaveTextContent('2 de 3')
    expect(findTypesPart()).not.toHaveTextContent('exemplo')
  })

  it('counts the creators of a group that have no type', () => {
    renderPace(
      [
        { account: 'ana', country: 'BR' },
        { account: 'bob', country: 'US' },
        { account: 'bel', country: 'US' },
      ],
      [makeNote('ana', 'professor')],
    )

    expect(listLines(findTypesGroup('Exterior'))).toEqual(['2 criadores sem tipo anotado'])
  })

  it('says no type was noted in the round', () => {
    renderPace([{ account: 'ana', country: 'BR' }], [makeNote('ana', '')])

    expect(findTypesPart()).toHaveTextContent('não coletado: nenhum tipo de criador anotado')
    expect(within(findTypesPart()).queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('marks a made up type and leaves it out of the count', () => {
    renderPace(
      [
        { account: 'ana', country: 'BR' },
        { account: 'bia', country: 'BR' },
      ],
      [EXAMPLE_NOTE, makeNote('bia', 'professor')],
    )

    expect(listLines(findTypesGroup('Brasil'))).toEqual([
      'professor: 1 de 2 criadores',
      'exemplo professora, fora da contagem',
    ])
    expect(findTypesPart()).not.toHaveTextContent('tipos inventados')
  })

  it('says no type was counted when every type is made up', () => {
    renderPace([{ account: 'ana' }], [EXAMPLE_NOTE])

    expect(listLines(findTypesGroup('País não confirmado'))).toEqual([
      'nenhum tipo contado: os anotados são exemplo',
      'exemplo professora, fora da contagem',
    ])
  })

  it('leaves the part out when there is no creator', () => {
    renderPace([])

    expect(screen.queryByRole('region', { name: 'Tipos de criador que falam da categoria' })).toBeNull()
  })

  it('comes after the three groups', () => {
    renderPace([{ account: 'ana', country: 'BR' }])

    const tables = screen.getAllByRole('table')
    const lastTable = tables[tables.length - 1]

    expect(lastTable.compareDocumentPosition(findTypesPart())).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})

describe('made up notes about creators', () => {
  it('marks the type and the reason of a saved profile as an example', async () => {
    renderPace([{ account: 'ana', country: 'BR' }], [EXAMPLE_NOTE])

    expect(readCells('ana')[0]).toBe('@anaBrasil · professora exemplo')

    const detail = await openDetail('ana')

    expect(detail['Por que falar com ele']).toBe('exemplo publica toda semana')
  })

  it('does not count as found an account that only exists in a made up note', () => {
    const ghost = { ...EXAMPLE_NOTE, handle: '@fantasma', type: '' }

    renderPace([{ account: 'edu', isSaved: false }], [ghost, makeNote('edu', 'professor')])

    expect(screen.getByText('Ainda não sabemos o ritmo do único criador achado.')).toBeInTheDocument()
    expect(readCells('fantasma')[0]).toBe('@fantasmapaís não confirmado · tipo não anotado exemplo')
    expect(screen.getAllByRole('button', { name: /^Ficha de/ }).map((button) => button.getAttribute('aria-label'))).toEqual([
      'Ficha de @edu',
      'Ficha de @fantasma',
    ])
    expect(listLines(findTypesPart())).toEqual(['professor: 1 de 1 criador'])
  })

  it('says every account of the list is an example when nothing else was found', () => {
    renderPace([], [EXAMPLE_NOTE])

    expect(screen.getByText('Nenhum criador achado: as contas da lista são exemplo.')).toBeInTheDocument()
  })
})

describe('parts read outside TikTok in a versioned round', () => {
  it('no longer repeats the watched profiles and the written types', () => {
    const data = makeData(makeCreatorsStudy([{ account: 'ana' }]), [makeNote('ana', 'professor')])

    renderTiktokRound(<CreatorsSection />, { data })

    const background = document.getElementById('criadores-fora') as HTMLElement
    const parts = [...background.querySelectorAll('[id^="criadores-"]')].map((part) => part.id)

    expect(parts).toEqual([
      'criadores-reais',
      'criadores-faltando',
      'criadores-pagamentos',
      'criadores-web',
    ])
    expect(document.getElementById('criadores-perfis')).toBeNull()
    expect(document.getElementById('criadores-tipos')).toBeNull()
  })
})
