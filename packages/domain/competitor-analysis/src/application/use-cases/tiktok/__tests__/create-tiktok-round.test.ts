import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokCompetitorAd,
  makeTiktokCreator,
  makeTiktokDescribedVideo,
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokQueries,
  makeTiktokRealCreator,
  makeTiktokRoundData,
  makeTiktokSavedPage,
  makeTiktokStudy,
  makeTiktokUrl,
  makeTiktokVideoSearch,
  makeTiktokWebEvidence,
} from '@domain/competitor-analysis/application/__tests__/factories/tiktok-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryTiktokRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/tiktok-round'
import {
  TiktokRoundRejectedError,
  TiktokRoundRule,
} from '@domain/competitor-analysis/application/errors/tiktok-round-rejected-error'
import { CreateTiktokRoundUseCase } from '@domain/competitor-analysis/application/use-cases/tiktok/create-tiktok-round'
import {
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  TiktokCertainty,
  TiktokChapterId,
  type TiktokSavedPage,
  TiktokEvidence,
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokPagesStudy,
  TiktokPost,
  TiktokRoundData,
  TiktokTestOrigin,
  TiktokVideoGroup,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { Project } from '@domain/projects'
import { beforeEach, describe, expect, it } from 'vitest'

function times<Item>(count: number, make: (position: number) => Item): Item[] {
  return Array.from({ length: count }, (_, position) => make(position))
}

function makePage(competitor: string | null = null) {
  return { url: makeTiktokUrl(), competitor, opened: true }
}

function repeatFirst<Item>(items: Item[]) {
  items.push(structuredClone(items[0]))
}

function withPages(overrides: Partial<TiktokPagesStudy>): TiktokRoundData {
  return makeTiktokRoundData({ scriptVersion: 2, tiktokPages: makeTiktokPages(overrides) })
}

function withDistinctPages(count: number): TiktokRoundData {
  const data = makeTiktokRoundData()
  data.web.pages.push(...times(count - data.web.pages.length, () => makePage()))

  return data
}

function withCompetitorPages(count: number): TiktokRoundData {
  const data = makeTiktokRoundData()
  data.web.pages.push(...times(count, () => makePage('Otter')))

  return data
}

function withSearches(count: number): TiktokRoundData {
  const data = makeTiktokRoundData()
  data.web.searches = times(count, () => ({ text: 'meeting notes', competitor: null }))

  return data
}

function withAds(count: number): TiktokRoundData {
  const data = makeTiktokRoundData()
  const [ad] = data.content.ads
  data.content.ads = [
    { ...ad, market: TiktokMarket.BRAZIL },
    ...times(count - 1, () => makeTiktokAd({ market: TiktokMarket.BRAZIL })),
  ]

  return data
}

function withSecondScriptAds(count: number): TiktokRoundData {
  return { ...withAds(count), scriptVersion: 2, tiktokPages: makeTiktokPages() }
}

function withCompetitorAds(count: number): TiktokRoundData {
  const data = makeTiktokRoundData()
  data.competitors.ads = times(count, () => makeTiktokCompetitorAd({ advertiser: 'Otter' }))

  return data
}

function withCreators(market: TiktokMarket) {
  return (count: number): TiktokRoundData => {
    const data = makeTiktokRoundData()
    data.creators.fromTool = times(count, () => makeTiktokCreator({ market }))

    return data
  }
}

function withCrossReadingRows(market: TiktokMarket) {
  return (count: number): TiktokRoundData => {
    const data = makeTiktokRoundData()
    const [row] = data.opportunities.crossReading
    data.opportunities.crossReading = times(count, (position) => ({
      ...row,
      id: position === 0 ? row.id : createID().toValue(),
      market,
    }))

    return data
  }
}

function withConclusionEvidences(evidences: TiktokEvidence[]): TiktokRoundData {
  const data = makeTiktokRoundData()
  data.summary.conclusions[0].evidences = evidences.map((evidence) => ({
    ...evidence,
    chapterId: TiktokChapterId.MARKET,
  }))
  data.web.pages.push(
    ...evidences.flatMap((evidence) =>
      evidence.origin === 'web' ? [{ url: evidence.url, competitor: null, opened: true }] : [],
    ),
  )

  return data
}

const UNCONFIRMED_VIDEO_ID = '7720299344687205700'
const SECOND_POST_ID = '7720299344687205701'

function makeUnconfirmedProfile(item: number, account: string) {
  return makeTiktokProfile({
    item,
    account,
    owner: { brand: account },
    confirmation: TiktokAccountConfirmation.UNCONFIRMED,
    proofUrl: undefined,
  })
}

function withUnconfirmedProfiles(
  evidences: TiktokEvidence[],
  certainty: TiktokCertainty = TiktokCertainty.LOW,
): TiktokRoundData {
  const data = withConclusionEvidences(evidences)
  data.summary.conclusions[0].certainty = certainty
  data.scriptVersion = 2
  data.tiktokPages = makeTiktokPages({
    pages: [1, 2, 3, 7, 8, 25, 26].map((item) => makeTiktokSavedPage({ item })),
    profiles: [
      makeTiktokProfile(),
      makeUnconfirmedProfile(2, 'otter.ai'),
      makeUnconfirmedProfile(3, 'fireflies'),
    ],
    posts: [
      makeTiktokPost(),
      makeTiktokPost({ videoId: UNCONFIRMED_VIDEO_ID, account: 'Otter.AI', seenIn: [1, 7, 26] }),
    ],
    searches: [
      makeTiktokVideoSearch({ videoIds: [makeTiktokPost().videoId, UNCONFIRMED_VIDEO_ID] }),
    ],
    insideVideos: [
      makeTiktokInsideVideo(),
      makeTiktokInsideVideo({ item: 26, videoId: UNCONFIRMED_VIDEO_ID }),
    ],
  })

  return data
}

function queried(queryNumber: number) {
  return makeTiktokAnnotationEvidence({ queryNumber })
}

function linked(url: string, warnings: TiktokEvidenceWarning[] = []) {
  return makeTiktokWebEvidence({ url, warnings })
}

const onlyUnconfirmed = {
  field: 'summary.conclusions[0].evidences',
  code: TiktokRoundRule.CONCLUSION_ONLY_UNCONFIRMED,
}

function certaintyNotLow(account: string) {
  return {
    field: 'summary.conclusions[0].certainty',
    code: TiktokRoundRule.CONCLUSION_CERTAINTY_NOT_LOW,
    variables: [account],
  }
}

describe('CreateTiktokRoundUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let tiktokRoundRepository: InMemoryTiktokRoundRepository
  let project: Project
  let sut: CreateTiktokRoundUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    tiktokRoundRepository = new InMemoryTiktokRoundRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new CreateTiktokRoundUseCase({
      project: projectRepository,
      tiktokRound: tiktokRoundRepository,
    })
  })

  function create(data: TiktokRoundData) {
    return sut.execute({ projectId: project.id.toValue(), data })
  }

  async function listRejectedFields(data: TiktokRoundData) {
    const error: unknown = await create(data).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(TiktokRoundRejectedError)

    return (error as TiktokRoundRejectedError).fields
  }

  it('stores the round of the project with one date for creation and saving', async () => {
    const data = makeTiktokRoundData()

    const round = await create(data)

    expect(tiktokRoundRepository.rounds).toEqual([round])
    expect(round.props.projectId.isEqual(project.id)).toBe(true)
    expect(round.props.data).toEqual(data)
    expect(round.props.savedAt).toEqual(round.props.createdAt)
  })

  it('refuses a project that does not exist', async () => {
    const promise = sut.execute({ projectId: createID().toValue(), data: makeTiktokRoundData() })

    await expect(promise).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    {
      rule: TiktokRoundRule.TOO_MANY_PAGES,
      limit: 110,
      field: 'web.pages[110]',
      build: withDistinctPages,
    },
    {
      rule: TiktokRoundRule.TOO_MANY_COMPETITOR_PAGES,
      limit: 9,
      field: 'web.pages[13]',
      build: withCompetitorPages,
    },
    {
      rule: TiktokRoundRule.TOO_MANY_SEARCHES,
      limit: 84,
      field: 'web.searches[84]',
      build: withSearches,
    },
    { rule: TiktokRoundRule.TOO_MANY_ADS, limit: 12, field: 'content.ads[12]', build: withAds },
    {
      rule: TiktokRoundRule.TOO_MANY_ADS,
      limit: 6,
      field: 'content.ads[6]',
      build: withSecondScriptAds,
    },
    {
      rule: TiktokRoundRule.TOO_MANY_COMPETITOR_ADS,
      limit: 3,
      field: 'competitors.ads[3]',
      build: withCompetitorAds,
    },
    {
      rule: TiktokRoundRule.TOO_MANY_CREATORS,
      limit: 8,
      field: 'creators.fromTool[8]',
      build: withCreators(TiktokMarket.BRAZIL),
    },
    {
      rule: TiktokRoundRule.TOO_MANY_CREATORS,
      limit: 4,
      field: 'creators.fromTool[4]',
      build: withCreators(TiktokMarket.ABROAD),
    },
    {
      rule: TiktokRoundRule.TOO_MANY_CROSS_READING_ROWS,
      limit: 8,
      field: 'opportunities.crossReading[8]',
      build: withCrossReadingRows(TiktokMarket.BRAZIL),
    },
    {
      rule: TiktokRoundRule.TOO_MANY_CROSS_READING_ROWS,
      limit: 8,
      field: 'opportunities.crossReading[8]',
      build: withCrossReadingRows(TiktokMarket.ABROAD),
    },
  ])('accepts $limit items and refuses the next one with $rule', async (limitCase) => {
    await create(limitCase.build(limitCase.limit))

    const fields = await listRejectedFields(limitCase.build(limitCase.limit + 1))

    expect(fields).toEqual([expect.objectContaining({ field: limitCase.field, code: limitCase.rule })])
    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('counts the cross reading rows of each market apart', async () => {
    const data = withCrossReadingRows(TiktokMarket.BRAZIL)(8)
    data.opportunities.crossReading.push(
      ...data.opportunities.crossReading.map((row) => ({
        ...row,
        id: createID().toValue(),
        market: TiktokMarket.ABROAD,
      })),
    )

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    {
      field: 'summary.conclusions[1].id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.summary.conclusions),
    },
    {
      field: 'content.ads[1].id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.content.ads),
    },
    {
      field: 'content.describedVideos[1].id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.content.describedVideos),
    },
    {
      field: 'competitors.ads[1].id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.competitors.ads),
    },
    {
      field: 'creators.fromTool[1].video.id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.creators.fromTool),
    },
    {
      field: 'opportunities.crossReading[1].id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.opportunities.crossReading),
    },
    {
      field: 'opportunities.gaps[1].id',
      repeat: (data: TiktokRoundData) => repeatFirst(data.opportunities.gaps),
    },
  ])('refuses a repeated id in $field', async ({ field, repeat }) => {
    const data = makeTiktokRoundData()
    repeat(data)

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      { field, code: TiktokRoundRule.DUPLICATED_ID, variables: [expect.any(String)] },
    ])
  })

  it.each([
    {
      field: 'content.describedVideos[1].id',
      repeat: ({ content }: TiktokRoundData) =>
        content.describedVideos.push({ ...content.describedVideos[0], id: content.ads[0].id }),
    },
    {
      field: 'competitors.ads[1].id',
      repeat: ({ content, competitors }: TiktokRoundData) =>
        competitors.ads.push({ ...competitors.ads[0], id: content.describedVideos[0].id }),
    },
    {
      field: 'creators.fromTool[1].video.id',
      repeat: ({ competitors, creators }: TiktokRoundData) => {
        const [creator] = creators.fromTool
        const video = { ...creator.video, id: competitors.ads[0].id }

        creators.fromTool.push({ ...creator, video })
      },
    },
  ])('refuses an id of another inspiration list in $field', async ({ field, repeat }) => {
    const data = makeTiktokRoundData()
    repeat(data)

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field,
        code: TiktokRoundRule.DUPLICATED_INSPIRATION_ID,
        variables: [expect.any(String)],
      },
    ])
  })

  it('reports each repetition of an id once, inside a list or across lists', async () => {
    const data = makeTiktokRoundData()
    const video = { ...data.content.describedVideos[0], id: data.content.ads[0].id }
    data.content.describedVideos.push(video, { ...video })

    const fields = await listRejectedFields(data)

    expect(fields.map(({ field, code }) => [field, code])).toEqual([
      ['content.describedVideos[2].id', TiktokRoundRule.DUPLICATED_ID],
      ['content.describedVideos[1].id', TiktokRoundRule.DUPLICATED_INSPIRATION_ID],
    ])
  })

  it('counts a page repeated with a trailing slash, a fragment or capitals in the host only once', async () => {
    const data = withCompetitorPages(9)
    const lastPage = data.web.pages[data.web.pages.length - 1]
    data.web.pages.push(
      { ...lastPage, url: `${lastPage.url}/` },
      { ...lastPage, url: `${lastPage.url}#prices`, competitor: ' otter ' },
      { ...lastPage, url: lastPage.url.replace('https://example.com', 'HTTPS://Example.COM') },
    )

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('refuses a repeated query number', async () => {
    const data = makeTiktokRoundData()
    data.queries.push({ ...data.queries[0] })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      { field: 'queries[33].number', code: TiktokRoundRule.DUPLICATED_QUERY, variables: ['1'] },
    ])
  })

  it('refuses web evidence whose page is not listed', async () => {
    const data = makeTiktokRoundData()
    const evidence = makeTiktokWebEvidence()
    data.customers.blockers.push(evidence)

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'customers.blockers[1].url',
        code: TiktokRoundRule.PAGE_NOT_LISTED,
        variables: [evidence.url],
      },
    ])
  })

  it.each([
    { situation: 'did not open', listAs: (url: string) => ({ url, opened: false }) },
    {
      situation: 'differs in the capitals of the path',
      listAs: (url: string) => ({ url: url.toUpperCase(), opened: true }),
    },
  ])('refuses web evidence whose listed page $situation', async ({ listAs }) => {
    const data = makeTiktokRoundData()
    const evidence = makeTiktokWebEvidence()
    data.customers.blockers.push(evidence)
    data.web.pages.push({ ...listAs(evidence.url), competitor: null })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'customers.blockers[1].url',
        code: TiktokRoundRule.PAGE_NOT_LISTED,
        variables: [evidence.url],
      },
    ])
  })

  it('accepts evidence of a page that did not open when marked as seen only in search', async () => {
    const data = makeTiktokRoundData()
    const evidence = makeTiktokWebEvidence({
      warnings: [TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH],
    })
    data.customers.blockers.push(evidence)
    data.web.pages.push({ url: evidence.url, competitor: null, opened: false })

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH, TiktokEvidenceWarning.REUSED])(
    'accepts unlisted evidence marked as %s and keeps its reading date',
    async (warning) => {
      const data = makeTiktokRoundData()
      data.customers.blockers.push(
        makeTiktokWebEvidence({ warnings: [warning], readAt: '2025-03-10' }),
      )

      const round = await create(data)

      expect(round.props.data.customers.blockers[1].readAt).toBe('2025-03-10')
    },
  )

  it.each([
    { situation: 'is not listed', pages: [] },
    { situation: 'did not open', pages: [{ competitor: null, opened: false }] },
  ])('refuses a new study whose page $situation', async ({ pages }) => {
    const data = makeTiktokRoundData()
    const study = makeTiktokStudy({ offline: true })
    data.content.studies.push(study)
    data.web.pages.push(...pages.map((page) => ({ ...page, url: study.url })))

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'content.studies[1].url',
        code: TiktokRoundRule.STUDY_NOT_OPENED,
        variables: [study.url],
      },
    ])
  })

  it('refuses a confirmed creator whose source was seen only in search', async () => {
    const data = makeTiktokRoundData()
    data.creators.real = [
      makeTiktokRealCreator({
        confirmed: true,
        evidence: makeTiktokWebEvidence({
          warnings: [TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH],
        }),
      }),
    ]

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'creators.real[0].evidence',
        code: TiktokRoundRule.CONFIRMED_CREATOR_NOT_OPENED,
      },
    ])
  })

  it.each([
    {
      situation: 'not confirmed, seen only in search',
      confirmed: false,
      warning: TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH,
    },
    {
      situation: 'confirmed, reused from a previous round',
      confirmed: true,
      warning: TiktokEvidenceWarning.REUSED,
    },
  ])('accepts a creator $situation', async ({ confirmed, warning }) => {
    const data = makeTiktokRoundData()
    data.creators.real = [
      makeTiktokRealCreator({
        confirmed,
        evidence: makeTiktokWebEvidence({ warnings: [warning] }),
      }),
    ]

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('accepts a study reused from a previous round', async () => {
    const data = makeTiktokRoundData()
    data.content.studies.push(makeTiktokStudy({ reused: true, offline: true }))

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    {
      support: 'the same page twice',
      evidences: () => {
        const evidence = makeTiktokWebEvidence()

        return [evidence, { ...evidence, url: `${evidence.url}/` }]
      },
    },
    {
      support: 'a source seen only in search',
      evidences: () => [
        makeTiktokWebEvidence(),
        makeTiktokWebEvidence({ warnings: [TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH] }),
      ],
    },
    {
      support: 'the same query of a tool twice',
      evidences: () => {
        const evidence = makeTiktokAnnotationEvidence()

        return [evidence, { ...evidence }]
      },
    },
    {
      support: 'one query written with two tool names',
      evidences: () => [
        makeTiktokAnnotationEvidence({ tool: 'Creative Center' }),
        makeTiktokAnnotationEvidence({ tool: 'Centro de criação' }),
      ],
    },
  ])('refuses a conclusion supported by $support', async ({ evidences }) => {
    const fields = await listRejectedFields(withConclusionEvidences(evidences()))

    expect(fields).toEqual([
      {
        field: 'summary.conclusions[0].evidences',
        code: TiktokRoundRule.CONCLUSION_WITHOUT_SUPPORT,
        variables: ['1', '2'],
      },
    ])
  })

  it('accepts a conclusion supported by two queries of a tool', async () => {
    const evidence = makeTiktokAnnotationEvidence()

    await create(withConclusionEvidences([evidence, { ...evidence, queryNumber: 2 }]))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    { example: 'an example without link', evidence: { origin: 'example' as const, statement: 'x' } },
    { example: 'an example annotation', evidence: makeTiktokAnnotationEvidence({ example: true }) },
  ])('refuses a conclusion that uses $example', async ({ evidence }) => {
    const data = withConclusionEvidences([
      makeTiktokWebEvidence(),
      makeTiktokWebEvidence(),
      evidence,
    ])

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'summary.conclusions[0].evidences[2]',
        code: TiktokRoundRule.CONCLUSION_WITH_EXAMPLE,
      },
    ])
  })

  it.each([
    {
      support: 'two accounts not confirmed',
      build: () => withUnconfirmedProfiles([queried(2), queried(3)]),
      expected: [onlyUnconfirmed],
    },
    {
      support: 'two accounts not confirmed with medium certainty',
      build: () => withUnconfirmedProfiles([queried(2), queried(3)], TiktokCertainty.MEDIUM),
      expected: [onlyUnconfirmed, certaintyNotLow('otter.ai')],
    },
    {
      support: 'a profile and a link of the same account not confirmed',
      build: () =>
        withUnconfirmedProfiles([
          queried(2),
          linked('https://www.tiktok.com/@otter.ai/video/7720299344687205700'),
        ]),
      expected: [onlyUnconfirmed],
    },
    {
      support: 'a profile and an inside video of the same account not confirmed',
      build: () => withUnconfirmedProfiles([queried(2), queried(26)]),
      expected: [onlyUnconfirmed],
    },
    {
      support: 'a link that writes the account not confirmed in capitals',
      build: () =>
        withUnconfirmedProfiles([queried(3), linked('https://tiktok.com/@OTTER.AI')]),
      expected: [onlyUnconfirmed],
    },
    {
      support: 'a link to a subdomain of TikTok with the account not confirmed',
      build: () =>
        withUnconfirmedProfiles([queried(3), linked('https://m.tiktok.com/@otter.ai')]),
      expected: [onlyUnconfirmed],
    },
    ...[
      { written: 'without the account', path: '@/video/7720299344687205700' },
      { written: 'with the at sign encoded', path: '%40otter.ai' },
      { written: 'as a photo of another account', path: '@outra/photo/7720299344687205700' },
      { written: 'with a broken encoding', path: '%E0%A4%A/video/7720299344687205700' },
    ].map(({ written, path }) => ({
      support: `a link of the account not confirmed written ${written}`,
      build: () =>
        withUnconfirmedProfiles(
          [queried(1), linked(`https://www.tiktok.com/${path}`)],
          TiktokCertainty.HIGH,
        ),
      expected: [certaintyNotLow('otter.ai')],
    })),
    {
      support: 'one confirmed account and one not confirmed with medium certainty',
      build: () => withUnconfirmedProfiles([queried(1), queried(2)], TiktokCertainty.MEDIUM),
      expected: [certaintyNotLow('otter.ai')],
    },
    {
      support: 'a link of an account not confirmed that was seen only in search',
      build: () =>
        withUnconfirmedProfiles(
          [
            queried(1),
            queried(7),
            linked('https://www.tiktok.com/@fireflies', [
              TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH,
            ]),
          ],
          TiktokCertainty.HIGH,
        ),
      expected: [certaintyNotLow('fireflies')],
    },
    {
      support: 'a single account not confirmed',
      build: () => withUnconfirmedProfiles([queried(2)]),
      expected: [
        {
          field: 'summary.conclusions[0].evidences',
          code: TiktokRoundRule.CONCLUSION_WITHOUT_SUPPORT,
          variables: ['1', '2'],
        },
      ],
    },
  ])('refuses a conclusion of the second script backed by $support', async ({ build, expected }) => {
    const fields = await listRejectedFields(build())

    expect(fields).toEqual(expected)
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    {
      support: 'one confirmed account and one not confirmed with low certainty',
      build: () => withUnconfirmedProfiles([queried(1), queried(2)]),
    },
    {
      support: 'an account not confirmed and a search of the brand with low certainty',
      build: () => withUnconfirmedProfiles([queried(2), queried(8)]),
    },
    {
      support: 'a link to another host that imitates the account',
      build: () =>
        withUnconfirmedProfiles(
          [queried(1), linked('https://nottiktok.com/@otter.ai')],
          TiktokCertainty.MEDIUM,
        ),
    },
    {
      support: 'a link to a video that is not in the posts',
      build: () =>
        withUnconfirmedProfiles(
          [queried(1), linked('https://www.tiktok.com/@/video/7720299344687205701')],
          TiktokCertainty.MEDIUM,
        ),
    },
    {
      support: 'a short link, which names neither account nor video',
      build: () =>
        withUnconfirmedProfiles(
          [queried(1), linked('https://vm.tiktok.com/ZMabc123/')],
          TiktokCertainty.MEDIUM,
        ),
    },
  ])('accepts a conclusion of the second script backed by $support', async ({ build }) => {
    await create(build())

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('does not judge accounts in a round without script version', async () => {
    const data = withConclusionEvidences([queried(2), queried(3)])
    data.summary.conclusions[0].certainty = TiktokCertainty.MEDIUM

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('refuses a test tied to a format that is not suggested', async () => {
    const data = makeTiktokRoundData()
    data.opportunities.tests[0].formatTitle = 'missing'

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'opportunities.tests[0].formatTitle',
        code: TiktokRoundRule.UNKNOWN_FORMAT_TITLE,
        variables: ['missing'],
      },
    ])
  })

  it('accepts a test tied to any of the listed formats', async () => {
    const data = makeTiktokRoundData()
    data.opportunities.formats.push({ ...data.opportunities.formats[0], title: 'Second format' })
    data.opportunities.tests[0].formatTitle = 'Second format'

    await expect(create(data)).resolves.toBeDefined()
  })

  it('refuses two suggested formats with the same title', async () => {
    const data = makeTiktokRoundData()
    const { title } = data.opportunities.formats[0]
    data.opportunities.formats.push({ ...data.opportunities.formats[0] })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'opportunities.formats[1].title',
        code: TiktokRoundRule.DUPLICATED_FORMAT_TITLE,
        variables: [title],
      },
    ])
  })

  it.each([
    {
      field: 'opportunities.tests[0].inspiredByIds[0]',
      breakReference: (data: TiktokRoundData) => {
        data.opportunities.tests[0].inspiredByIds = ['missing']
      },
    },
    {
      field: 'opportunities.tests[0].from.id',
      breakReference: (data: TiktokRoundData) => {
        data.opportunities.tests[0].from.id = 'missing'
      },
    },
    {
      field: 'opportunities.formats[0].conclusionId',
      breakReference: (data: TiktokRoundData) => {
        data.opportunities.formats[0].conclusionId = 'missing'
      },
    },
    {
      field: 'opportunities.creatorsToContact[0].conclusionId',
      breakReference: (data: TiktokRoundData) => {
        data.opportunities.creatorsToContact[0].conclusionId = 'missing'
      },
    },
    {
      field: 'opportunities.gaps[0].crossReadingId',
      breakReference: (data: TiktokRoundData) => {
        data.opportunities.gaps[0].crossReadingId = 'missing'
      },
    },
  ])('refuses the unknown reference in $field', async ({ field, breakReference }) => {
    const data = makeTiktokRoundData()
    breakReference(data)

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      { field, code: TiktokRoundRule.UNKNOWN_REFERENCE, variables: ['missing'] },
    ])
  })

  it('accepts a test inspired by competitor ads, creator videos and described videos', async () => {
    const data = makeTiktokRoundData()
    data.opportunities.tests[0].inspiredByIds = [
      data.competitors.ads[0].id,
      data.creators.fromTool[0].video.id,
      data.content.describedVideos[0].id,
    ]
    data.opportunities.tests[0].from = { type: TiktokTestOrigin.GAP, id: data.opportunities.gaps[0].id }

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    { ban: 'in the banned group', overrides: { group: TiktokVideoGroup.BANNED } },
    { ban: 'with a ban', overrides: { banned: { by: 'ASA', reason: 'ad', country: 'UK' } } },
  ])('refuses a test inspired by a video $ban', async ({ overrides }) => {
    const data = makeTiktokRoundData()
    const video = makeTiktokDescribedVideo(overrides)
    data.content.describedVideos.push(video)
    data.web.pages.push({ url: video.evidence.url, competitor: null, opened: true })
    data.opportunities.tests[0].inspiredByIds = [video.id]

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'opportunities.tests[0].inspiredByIds[0]',
        code: TiktokRoundRule.BANNED_INSPIRATION,
        variables: [video.id],
      },
    ])
  })

  it('accepts a test inspired by a post of a brand and by a post of a user', async () => {
    const data = withPages({
      posts: [
        makeTiktokPost(),
        makeTiktokPost({ videoId: SECOND_POST_ID, account: 'maria.produtiva', seenIn: [7] }),
      ],
      searches: [makeTiktokVideoSearch({ videoIds: [makeTiktokPost().videoId, SECOND_POST_ID] })],
    })
    data.opportunities.tests[0].inspiredByIds = [data.tiktokPages!.posts[0].videoId, SECOND_POST_ID]

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('refuses a test inspired by a video that is not among the saved posts', async () => {
    const data = withPages({})
    data.opportunities.tests[0].inspiredByIds = [SECOND_POST_ID]

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'opportunities.tests[0].inspiredByIds[0]',
        code: TiktokRoundRule.UNKNOWN_REFERENCE,
        variables: [SECOND_POST_ID],
      },
    ])
  })

  it('refuses a saved post that shares its id with another inspiration list', async () => {
    const data = withPages({})
    const { videoId } = data.tiktokPages!.posts[0]
    data.content.ads[0].id = videoId
    data.opportunities.tests[0].inspiredByIds = [videoId]

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[0].videoId',
        code: TiktokRoundRule.DUPLICATED_INSPIRATION_ID,
        variables: [videoId],
      },
    ])
  })

  it('refuses a test inspired by a post that is the same video as a banned one', async () => {
    const data = withPages({})
    const { videoId } = data.tiktokPages!.posts[0]
    const video = makeTiktokDescribedVideo({
      group: TiktokVideoGroup.BANNED,
      evidence: makeTiktokWebEvidence({
        warnings: [],
        url: `https://tiktok.com/@outra.conta/video/${videoId}?lang=pt-BR`,
      }),
    })
    data.content.describedVideos.push(video)
    data.web.pages.push({ url: video.evidence.url, competitor: null, opened: true })
    data.opportunities.tests[0].inspiredByIds = [videoId]

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'opportunities.tests[0].inspiredByIds[0]',
        code: TiktokRoundRule.BANNED_INSPIRATION,
        variables: [videoId],
      },
    ])
  })

  it('reports the problems of different rules at once and stores nothing', async () => {
    const data = makeTiktokRoundData()
    data.queries.push({ ...data.queries[0] })
    data.opportunities.gaps[0].crossReadingId = 'missing'

    const fields = await listRejectedFields(data)

    expect(fields.map((issue) => issue.code)).toEqual([
      TiktokRoundRule.DUPLICATED_QUERY,
      TiktokRoundRule.UNKNOWN_REFERENCE,
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  const queryPlaces = [
    {
      field: 'queries[33].number',
      place: (data: TiktokRoundData, queryNumber: number) => {
        data.queries = [
          ...makeTiktokQueries(33),
          { ...data.queries[0], number: queryNumber },
        ]
      },
    },
    {
      field: 'competitors.ads[0].evidence.queryNumber',
      place: (data: TiktokRoundData, queryNumber: number) => {
        data.competitors.ads[0].evidence = makeTiktokAnnotationEvidence({ queryNumber })
      },
    },
  ]

  it.each(
    queryPlaces.flatMap((queryPlace) => [
      { ...queryPlace, scriptVersion: undefined, queryNumber: 34, queryTotal: '33' },
      { ...queryPlace, scriptVersion: 2 as const, queryNumber: 52, queryTotal: '51' },
    ]),
  )(
    'refuses query $queryNumber in $field, above the $queryTotal of the script',
    async ({ field, place, scriptVersion, queryNumber, queryTotal }) => {
      const data = makeTiktokRoundData({ scriptVersion })
      place(data, queryNumber)

      const fields = await listRejectedFields(data)

      expect(fields).toEqual([
        { field, code: TiktokRoundRule.QUERY_OUT_OF_SCRIPT, variables: [queryTotal] },
      ])
      expect(tiktokRoundRepository.rounds).toEqual([])
    },
  )

  it.each(queryPlaces)('accepts query 34 in $field with the second script', async ({ place }) => {
    const data = makeTiktokRoundData({ scriptVersion: 2 })
    place(data, 34)

    await create(data)

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    {
      flaw: 'a round of the second script without the TikTok pages',
      data: () => makeTiktokRoundData({ scriptVersion: 2, tiktokPages: undefined }),
      code: TiktokRoundRule.PAGES_REQUIRED,
    },
    {
      flaw: 'the TikTok pages without the script version',
      data: () => makeTiktokRoundData({ tiktokPages: makeTiktokPages() }),
      code: TiktokRoundRule.PAGES_WITHOUT_SCRIPT,
    },
  ])('refuses $flaw', async ({ data, code }) => {
    const fields = await listRejectedFields(data())

    expect(fields).toEqual([{ field: 'tiktokPages', code }])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    {
      round: 'a round of the second script with the five lists empty',
      data: () =>
        withPages({ pages: [], profiles: [], posts: [], searches: [], insideVideos: [] }),
    },
    {
      round: 'a round of the first script without the TikTok pages',
      data: () => makeTiktokRoundData(),
    },
  ])('stores $round', async ({ data }) => {
    await create(data())

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('refuses a video that is not in the posts, in a search and in an inside video', async () => {
    const data = withPages({
      searches: [makeTiktokVideoSearch({ videoIds: ['7720299344687205655', '111'] })],
      insideVideos: [makeTiktokInsideVideo({ videoId: '222' })],
    })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'tiktokPages.searches[0].videoIds[1]',
        code: TiktokRoundRule.UNKNOWN_REFERENCE,
        variables: ['111'],
      },
      {
        field: 'tiktokPages.insideVideos[0].videoId',
        code: TiktokRoundRule.UNKNOWN_REFERENCE,
        variables: ['222'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    {
      field: 'tiktokPages.profiles[0].item',
      overrides: { profiles: [makeTiktokProfile({ item: 19 })] },
    },
    {
      field: 'tiktokPages.posts[0].seenIn[1]',
      overrides: { posts: [makeTiktokPost({ seenIn: [7, 19, 25] })] },
    },
    {
      field: 'tiktokPages.posts[0].viewsItem',
      overrides: { posts: [makeTiktokPost({ viewsItem: 19 })] },
    },
    {
      field: 'tiktokPages.searches[0].item',
      overrides: {
        posts: [makeTiktokPost({ seenIn: [1, 25], viewsItem: 1 })],
        searches: [makeTiktokVideoSearch({ item: 19, brand: null })],
      },
    },
    {
      field: 'tiktokPages.insideVideos[0].item',
      overrides: { insideVideos: [makeTiktokInsideVideo({ item: 19 })] },
    },
  ])('refuses an item without a saved page in $field', async ({ field, overrides }) => {
    const fields = await listRejectedFields(withPages(overrides))

    expect(fields).toEqual([
      { field, code: TiktokRoundRule.UNKNOWN_REFERENCE, variables: ['19'] },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  function withProfileWithoutPage(confirmation: TiktokAccountConfirmation) {
    return withPages({
      profiles: [
        makeTiktokProfile(),
        makeTiktokProfile({ item: 5, owner: { brand: 'Otter' }, confirmation }),
      ],
    })
  }

  it('stores a profile not found whose item has no saved page', async () => {
    await create(withProfileWithoutPage(TiktokAccountConfirmation.NOT_FOUND))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('refuses an unconfirmed profile whose item has no saved page', async () => {
    const fields = await listRejectedFields(
      withProfileWithoutPage(TiktokAccountConfirmation.UNCONFIRMED),
    )

    expect(fields).toEqual([
      {
        field: 'tiktokPages.profiles[1].item',
        code: TiktokRoundRule.UNKNOWN_REFERENCE,
        variables: ['5'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses a link with another video number, comparing the numbers as text', async () => {
    const data = withPages({
      posts: [makeTiktokPost({ url: 'https://www.tiktok.com/@tldv.io/video/7720299344687205656' })],
    })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[0].url',
        code: TiktokRoundRule.VIDEO_LINK_MISMATCH,
        variables: ['7720299344687205655'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses a post of an account other than the one in its link', async () => {
    const url = 'https://www.tiktok.com/@tldv.io/video/7720299344687205655'
    const data = withPages({ posts: [makeTiktokPost({ account: 'otter.ai', url, seenIn: [7, 25] })] })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[0].account',
        code: TiktokRoundRule.VIDEO_ACCOUNT_MISMATCH,
        variables: ['tldv.io'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    { link: 'written with other letter case', account: 'TLDV.io', linkAccount: 'tldv.io' },
    { link: 'without the account', account: 'tldv.io', linkAccount: '' },
  ])('stores a post whose link has the account $link', async ({ account, linkAccount }) => {
    const url = `https://www.tiktok.com/@${linkAccount}/video/7720299344687205655`

    await create(withPages({ posts: [makeTiktokPost({ account, url })] }))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  function withVideoPublishedAt(instant: string, pages?: TiktokSavedPage[]) {
    const videoId = String(BigInt(Date.parse(instant) / 1000) << 32n)

    return withPages({
      ...(pages ? { pages } : {}),
      posts: [makeTiktokPost({ videoId, seenIn: [1, 7] })],
      searches: [makeTiktokVideoSearch({ videoIds: [videoId] })],
      insideVideos: [],
    })
  }

  it.each([
    { moment: 'before 2016', instant: '2015-12-31T23:59:59Z' },
    { moment: 'more than a day after the reading', instant: '2026-12-25T00:10:01-03:00' },
  ])('refuses a video number dated $moment', async ({ instant }) => {
    const fields = await listRejectedFields(withVideoPublishedAt(instant))

    expect(fields).toEqual([
      { field: 'tiktokPages.posts[0].videoId', code: TiktokRoundRule.IMPLAUSIBLE_VIDEO_DATE },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    { moment: 'at the start of 2016', instant: '2016-01-01T00:00:00Z' },
    { moment: 'a day after the reading', instant: '2026-12-25T00:10:00-03:00' },
  ])('stores a video number dated $moment', async ({ instant }) => {
    await create(withVideoPublishedAt(instant))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('compares the video date with the latest reading of the pages that show the post', async () => {
    const pages = [
      makeTiktokSavedPage({ item: 1 }),
      makeTiktokSavedPage({ item: 7, readAt: '2026-12-30T10:00:00-03:00' }),
      makeTiktokSavedPage({ item: 25 }),
    ]

    await create(withVideoPublishedAt('2026-12-28T12:00:00Z', pages))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('ignores the reading of a page that does not show the post when dating the video', async () => {
    const pages = [
      makeTiktokSavedPage({ item: 1 }),
      makeTiktokSavedPage({ item: 7 }),
      makeTiktokSavedPage({ item: 25, readAt: '2026-12-30T10:00:00-03:00' }),
    ]

    const fields = await listRejectedFields(withVideoPublishedAt('2026-12-28T12:00:00Z', pages))

    expect(fields).toEqual([
      { field: 'tiktokPages.posts[0].videoId', code: TiktokRoundRule.IMPLAUSIBLE_VIDEO_DATE },
    ])
  })

  it.each(['tldv', 'tldvio', 'tldv.io ', 'https://tiktok.com/tldv.io'])(
    'refuses the profile account "%s" when no post of its item is of it',
    async (account) => {
      const data = withPages({ profiles: [makeTiktokProfile({ account })] })

      const fields = await listRejectedFields(data)

      expect(fields).toEqual([
        {
          field: 'tiktokPages.profiles[0].account',
          code: TiktokRoundRule.PROFILE_ACCOUNT_MISMATCH,
          variables: ['1', '@tldv.io'],
        },
      ])
      expect(tiktokRoundRepository.rounds).toEqual([])
    },
  )

  it.each([
    {
      profile: 'written with other letter case',
      overrides: { profiles: [makeTiktokProfile({ account: 'TLDV.io' })] },
    },
    {
      profile: 'whose item shows no post',
      overrides: {
        profiles: [makeTiktokProfile({ account: 'tldv' })],
        posts: [makeTiktokPost({ seenIn: [7, 25] })],
      },
    },
    {
      profile: 'whose item also shows a post of another account',
      overrides: {
        posts: [
          makeTiktokPost(),
          makeTiktokPost({
            videoId: UNCONFIRMED_VIDEO_ID,
            account: 'otter.ai',
            seenIn: [1],
            viewsItem: 1,
          }),
        ],
      },
    },
  ])('stores a profile $profile', async ({ overrides }) => {
    await create(withPages(overrides))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  function withVideoTotal(videoTotal: number, posts: TiktokPost[]) {
    return withPages({ profiles: [makeTiktokProfile({ videoTotal })], posts })
  }

  const twoProfilePosts = [
    makeTiktokPost(),
    makeTiktokPost({ videoId: UNCONFIRMED_VIDEO_ID, seenIn: [1], viewsItem: 1 }),
  ]

  it.each([0, 1])('refuses a video total of %i below the posts of the account', async (total) => {
    const fields = await listRejectedFields(withVideoTotal(total, twoProfilePosts))

    expect(fields).toEqual([
      {
        field: 'tiktokPages.profiles[0].videoTotal',
        code: TiktokRoundRule.VIDEO_TOTAL_BELOW_POSTS,
        variables: ['2', '1'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    { counted: 'equal to the posts of the account', total: 2, posts: twoProfilePosts },
    {
      counted: 'that leaves out posts of other accounts and of other items',
      total: 1,
      posts: [
        makeTiktokPost(),
        makeTiktokPost({
          videoId: UNCONFIRMED_VIDEO_ID,
          account: 'otter.ai',
          seenIn: [1],
          viewsItem: 1,
        }),
        makeTiktokPost({ videoId: '7720299344687205701', seenIn: [25], viewsItem: 25 }),
      ],
    },
  ])('stores a video total $counted', async ({ total, posts }) => {
    await create(withVideoTotal(total, posts))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  function makeMention(brand: string, about = TiktokBrandMentionAnswer.YES) {
    return { brand, about, reason: 'Cita a marca' }
  }

  function missingMention(brand: string, item: number) {
    return {
      field: 'tiktokPages.posts[0].brandMentions',
      code: TiktokRoundRule.BRAND_MENTION_REQUIRED,
      variables: [brand, String(item)],
    }
  }

  it.each([
    { annotation: 'without the list', brandMentions: undefined },
    { annotation: 'with the list empty', brandMentions: [] },
    { annotation: 'about another brand only', brandMentions: [makeMention('Otter')] },
  ])('refuses a post of a brand search $annotation', async ({ brandMentions }) => {
    const data = withPages({ posts: [makeTiktokPost({ brandMentions })] })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([missingMention('tl;dv', 7)])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    {
      answer: 'that says it is about the brand',
      mention: makeMention('tl;dv', TiktokBrandMentionAnswer.YES),
    },
    {
      answer: 'that says it is not about the brand',
      mention: makeMention('tl;dv', TiktokBrandMentionAnswer.NO),
    },
    {
      answer: 'that does not know if it is about the brand',
      mention: makeMention('tl;dv', TiktokBrandMentionAnswer.UNKNOWN),
    },
    { answer: 'with the brand in other letter case', mention: makeMention(' TL;DV ') },
  ])('stores a post of a brand search $answer', async ({ mention }) => {
    await create(withPages({ posts: [makeTiktokPost({ brandMentions: [mention] })] }))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    {
      post: 'of a category search',
      searches: [makeTiktokVideoSearch({ item: 19, brand: null })],
      seenIn: [1, 19, 25],
    },
    { post: 'seen in no search', searches: [], seenIn: [1, 25] },
  ])('stores a post $post without the brand annotation', async ({ searches, seenIn }) => {
    const posts = [makeTiktokPost({ brandMentions: undefined, seenIn, viewsItem: 1 })]

    await create(withRecords({ posts, searches }))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  const twoSearchPages = [1, 7, 8, 25].map((item) => makeTiktokSavedPage({ item }))

  it('asks once for the annotation of a post in two searches of the same brand', async () => {
    const data = withPages({
      pages: twoSearchPages,
      posts: [makeTiktokPost({ brandMentions: undefined, seenIn: [1, 7, 8, 25] })],
      searches: [makeTiktokVideoSearch(), makeTiktokVideoSearch({ item: 8, brand: 'TL;DV' })],
    })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([missingMention('tl;dv', 7)])
  })

  it.each([
    {
      answered: 'none of them',
      brandMentions: undefined,
      missing: [missingMention('tl;dv', 7), missingMention('Otter', 8)],
    },
    {
      answered: 'only the first',
      brandMentions: [makeMention('tl;dv')],
      missing: [missingMention('Otter', 8)],
    },
  ])(
    'asks for each brand that searched the video when the post answers $answered',
    async ({ brandMentions, missing }) => {
      const data = withPages({
        pages: twoSearchPages,
        posts: [makeTiktokPost({ brandMentions, seenIn: [1, 7, 8, 25] })],
        searches: [makeTiktokVideoSearch(), makeTiktokVideoSearch({ item: 8, brand: 'Otter' })],
      })

      const fields = await listRejectedFields(data)

      expect(fields).toEqual(missing)
      expect(tiktokRoundRepository.rounds).toEqual([])
    },
  )

  const OTHER_PROFILE_BRANDS = ['Otter.ai', 'Fireflies', 'Fathom', 'Notta', 'Tactiq']

  function withBrandProfiles(brands: string[], searchedBrand: string | null) {
    const missingProfiles = brands.map((brand) => ({
      item: 1,
      owner: { brand },
      confirmation: TiktokAccountConfirmation.NOT_FOUND,
    }))

    const item = searchedBrand ? 7 : 19

    return withRecords({
      profiles: [makeTiktokProfile(), ...missingProfiles],
      posts: [
        makeTiktokPost({
          brandMentions: searchedBrand ? [makeMention(searchedBrand)] : undefined,
          seenIn: [1, item, 25],
        }),
      ],
      searches: [makeTiktokVideoSearch({ item, brand: searchedBrand })],
    })
  }

  it('refuses a search of a brand written unlike the six brands of the profiles', async () => {
    const fields = await listRejectedFields(withBrandProfiles(OTHER_PROFILE_BRANDS, 'Otter'))

    expect(fields).toEqual([
      {
        field: 'tiktokPages.searches[0].brand',
        code: TiktokRoundRule.UNKNOWN_SEARCH_BRAND,
        variables: ['Otter', 'tl;dv, Otter.ai, Fireflies, Fathom, Notta, Tactiq'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it.each([
    { search: 'written with other case and spaces', brands: 5, searchedBrand: ' OTTER.AI ' },
    { search: 'of an unlisted brand among five profiles', brands: 4, searchedBrand: 'Read' },
    { search: 'of the category', brands: 5, searchedBrand: null },
  ])('stores a search $search', async ({ brands, searchedBrand }) => {
    await create(withBrandProfiles(OTHER_PROFILE_BRANDS.slice(0, brands), searchedBrand))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it.each([
    { searches: 'without the video', records: [makeTiktokVideoSearch({ videoIds: [] })] },
    { searches: 'not recorded', records: [] },
  ])('refuses a post seen in a search item with the search $searches', async ({ records }) => {
    const fields = await listRejectedFields(withPages({ searches: records }))

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[0].seenIn[1]',
        code: TiktokRoundRule.SEEN_ITEM_WITHOUT_SEARCH_VIDEO,
        variables: ['7'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses a search video whose post was not seen in the search item', async () => {
    const data = withPages({ posts: [makeTiktokPost({ seenIn: [1, 25], viewsItem: 1 })] })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[0].seenIn',
        code: TiktokRoundRule.SEARCH_VIDEO_NOT_SEEN,
        variables: ['7'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses only the second annotation of the same brand in a post', async () => {
    const brandMentions = [
      makeMention('tl;dv'),
      makeMention(' TL;DV ', TiktokBrandMentionAnswer.NO),
    ]

    const fields = await listRejectedFields(
      withPages({ posts: [makeTiktokPost({ brandMentions })] }),
    )

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[0].brandMentions[1].brand',
        code: TiktokRoundRule.DUPLICATED_BRAND_MENTION,
        variables: [' TL;DV '],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses only the second profile of the same brand', async () => {
    const profiles = [makeTiktokProfile(), makeTiktokProfile({ owner: { brand: 'TL;DV' } })]

    const fields = await listRejectedFields(withPages({ profiles }))

    expect(fields).toEqual([
      {
        field: 'tiktokPages.profiles[1].owner.brand',
        code: TiktokRoundRule.DUPLICATED_BRAND_PROFILE,
        variables: ['TL;DV'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('stores two creator profiles of different items', async () => {
    const creator = (item: number) => makeTiktokProfile({ item, owner: { creator: true } })

    await create(withRecords({ profiles: [creator(37), creator(38)] }))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  it('stores a page repeated in the same item, a later reading of it', async () => {
    const pages = [1, 7, 7, 25].map((item) => makeTiktokSavedPage({ item }))

    await create(withPages({ pages }))

    expect(tiktokRoundRepository.rounds).toHaveLength(1)
  })

  const otherVideoId = '7720299344687205700'
  const categoryPost = () => makeTiktokPost({ seenIn: [1, 19, 25] })
  const creatorProfile = () => makeTiktokProfile({ item: 37, owner: { creator: true } })

  function withRecords(overrides: Partial<TiktokPagesStudy>) {
    const items = [1, 7, 19, 25, 26, 37, 38]

    return withPages({ pages: items.map((item) => makeTiktokSavedPage({ item })), ...overrides })
  }

  it.each([
    {
      record: 'second search of the same brand item',
      overrides: { searches: [makeTiktokVideoSearch(), makeTiktokVideoSearch()] },
      field: 'tiktokPages.searches[1].item',
      code: TiktokRoundRule.DUPLICATED_SEARCH_ITEM,
      variables: ['7'],
    },
    {
      record: 'second search of the same category item',
      overrides: {
        posts: [categoryPost()],
        searches: [
          makeTiktokVideoSearch({ item: 19, brand: null }),
          makeTiktokVideoSearch({ item: 19, brand: null }),
        ],
      },
      field: 'tiktokPages.searches[1].item',
      code: TiktokRoundRule.DUPLICATED_SEARCH_ITEM,
      variables: ['19'],
    },
    {
      record: 'second video seen inside in the same item',
      overrides: {
        posts: [
          makeTiktokPost(),
          makeTiktokPost({ videoId: otherVideoId, seenIn: [25], views: { missing: 'none' } }),
        ],
        insideVideos: [
          makeTiktokInsideVideo(),
          makeTiktokInsideVideo({ videoId: otherVideoId }),
        ],
      },
      field: 'tiktokPages.insideVideos[1].item',
      code: TiktokRoundRule.DUPLICATED_INSIDE_VIDEO_ITEM,
      variables: ['25'],
    },
    {
      record: 'same video seen inside in a second item',
      overrides: {
        posts: [makeTiktokPost({ seenIn: [1, 7, 25, 26] })],
        insideVideos: [makeTiktokInsideVideo(), makeTiktokInsideVideo({ item: 26 })],
      },
      field: 'tiktokPages.insideVideos[1].videoId',
      code: TiktokRoundRule.DUPLICATED_INSIDE_VIDEO,
      variables: [makeTiktokPost().videoId],
    },
    {
      record: 'second creator profile of the same item',
      overrides: { profiles: [creatorProfile(), creatorProfile()] },
      field: 'tiktokPages.profiles[1].item',
      code: TiktokRoundRule.DUPLICATED_CREATOR_ITEM,
      variables: ['37'],
    },
    {
      record: 'brand search without brand',
      overrides: { searches: [makeTiktokVideoSearch({ brand: null })] },
      field: 'tiktokPages.searches[0].brand',
      code: TiktokRoundRule.BRAND_SEARCH_WITHOUT_BRAND,
      variables: ['7'],
    },
    {
      record: 'video seen inside without its own item in seenIn',
      overrides: { posts: [makeTiktokPost({ seenIn: [1, 7] })] },
      field: 'tiktokPages.posts[0].seenIn',
      code: TiktokRoundRule.INSIDE_VIDEO_NOT_SEEN,
      variables: ['25'],
    },
  ])('refuses a $record', async ({ overrides, field, code, variables }) => {
    const fields = await listRejectedFields(withRecords(overrides))

    expect(fields).toEqual([{ field, code, variables }])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses a category search with a brand', async () => {
    const brandMentions = [makeMention('tl;dv')]
    const posts = [makeTiktokPost({ seenIn: [1, 19, 25], brandMentions })]
    const searches = [makeTiktokVideoSearch({ item: 19 })]

    const fields = await listRejectedFields(withRecords({ posts, searches }))

    expect(fields).toEqual([
      {
        field: 'tiktokPages.searches[0].brand',
        code: TiktokRoundRule.CATEGORY_SEARCH_WITH_BRAND,
        variables: ['19'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })

  it('refuses only the second record of the same video', async () => {
    const data = withPages({ posts: [makeTiktokPost(), makeTiktokPost()] })

    const fields = await listRejectedFields(data)

    expect(fields).toEqual([
      {
        field: 'tiktokPages.posts[1].videoId',
        code: TiktokRoundRule.DUPLICATED_VIDEO,
        variables: ['7720299344687205655'],
      },
    ])
    expect(tiktokRoundRepository.rounds).toEqual([])
  })
})
