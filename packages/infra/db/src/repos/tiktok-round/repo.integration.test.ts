import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import {
  TiktokCertainty,
  TiktokMarket,
  TiktokQueryStatus,
  TiktokRound,
  TiktokRoundData,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'
import { SqliteTiktokRoundRepository } from '@infra/db/repos/tiktok-round/repo'

function buildData(overrides: Partial<TiktokRoundData> = {}): TiktokRoundData {
  return {
    collectedAt: '2026-12-01',
    queries: [
      { number: 1, status: TiktokQueryStatus.DONE, reason: null },
      { number: 2, status: TiktokQueryStatus.NOT_SEEN, reason: 'não abriu' },
    ],
    notCollected: [{ item: 'Comentários', reason: 'captcha' }],
    web: {
      pages: [{ url: 'https://example.com/preços', competitor: null, opened: true }],
      searches: [{ text: 'gravação de reunião', competitor: 'Alfa' }],
      notSearched: [],
    },
    summary: {
      opening: {
        question: 'O que a pesquisa sustenta?',
        answers: {
          [TiktokMarket.BRAZIL]: 'Há procura',
          [TiktokMarket.ABROAD]: 'Há disputa',
        },
        certainty: TiktokCertainty.MEDIUM,
        certaintyReason: 'Amostra pequena',
        unknowns: [{ item: 'Receita', searchedIn: 'Relatórios' }],
      },
      conclusions: [],
      explanation: null,
    },
    market: { opening: null, usage: [], sizes: [], alternatives: [], rules: [] },
    customers: { opening: null, points: [], vocabulary: [], blockers: [] },
    competitors: {
      opening: null,
      sheets: [],
      onTikTok: [],
      ads: [],
      promises: [],
      brazil: [],
      criticisms: [],
    },
    channel: { opening: null, reach: [], trending: [], cases: [], measures: [] },
    content: {
      opening: null,
      describedVideos: [],
      themes: {
        [TiktokMarket.BRAZIL]: { missing: 'sem volume na ferramenta' },
        [TiktokMarket.ABROAD]: [],
      },
      ads: [],
      hashtags: { [TiktokMarket.BRAZIL]: [], [TiktokMarket.ABROAD]: [] },
      studies: [],
      studyWarnings: [],
      readings: {
        [TiktokMarket.BRAZIL]: { suggests: 'Testar', cannotConclude: 'Alcance' },
        [TiktokMarket.ABROAD]: { suggests: 'Comparar', cannotConclude: 'Conversão' },
      },
    },
    creators: {
      opening: null,
      fromTool: [],
      real: [],
      cited: [],
      webMentions: [],
      payments: [],
      searchedWords: ['ata de reunião'],
      foundInBrazil: 0,
    },
    opportunities: {
      opening: null,
      crossReading: [],
      gaps: [],
      formats: [],
      creatorsToContact: [],
      tests: [],
    },
    ...overrides,
  }
}

describe('SqliteTiktokRoundRepository', () => {
  let temp: TempDatabase
  let repository: SqliteTiktokRoundRepository
  let projectId: ID

  function buildRound(
    overrides: { projectId?: ID; collectedAt?: string; createdAt?: string } = {},
  ): TiktokRound {
    const createdAt = new Date(overrides.createdAt ?? '2026-12-02T10:00:00.000Z')

    return TiktokRound.create({
      projectId: overrides.projectId ?? projectId,
      data: buildData({ collectedAt: overrides.collectedAt ?? '2026-12-01' }),
      createdAt,
      savedAt: createdAt,
    })
  }

  async function createProject(): Promise<ID> {
    const project = Project.create({
      name: 'Acme',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Acme project',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)

    return project.id
  }

  beforeEach(async () => {
    temp = createTempDatabase()
    repository = new SqliteTiktokRoundRepository(temp.database)
    projectId = await createProject()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('round-trips every field of a round', async () => {
    const round = buildRound()

    await repository.create(round)
    const found = await repository.findInProject({ projectId, roundId: round.id })

    expect(found?.id).toEqual(round.id)
    expect(found?.props).toEqual(round.props)
  })

  it('lists by collection date and breaks ties by creation, newest first', async () => {
    const older = buildRound({ collectedAt: '2026-12-01', createdAt: '2026-12-20T10:00:00.000Z' })
    const earlyNewer = buildRound({
      collectedAt: '2026-12-15',
      createdAt: '2026-12-16T10:00:00.000Z',
    })
    const lateNewer = buildRound({
      collectedAt: '2026-12-15',
      createdAt: '2026-12-17T10:00:00.000Z',
    })

    await repository.create(earlyNewer)
    await repository.create(older)
    await repository.create(lateNewer)
    const rounds = await repository.listByProject(projectId)

    expect(rounds.map((round) => round.id)).toEqual([lateNewer.id, earlyNewer.id, older.id])
  })

  it('replaces the data and the save time of one round, keeping the creation time', async () => {
    const replaced = buildRound()
    const untouched = buildRound({ collectedAt: '2026-11-01' })
    await repository.create(replaced)
    await repository.create(untouched)
    const data = buildData({ collectedAt: '2026-12-10', queries: [] })
    const savedAt = new Date('2026-12-11T09:00:00.000Z')

    await repository.replace(
      TiktokRound.reference(replaced.id, {
        projectId,
        data,
        createdAt: new Date('2027-01-01T00:00:00.000Z'),
        savedAt,
      }),
    )
    const found = await repository.findInProject({ projectId, roundId: replaced.id })
    const other = await repository.findInProject({ projectId, roundId: untouched.id })
    const stored = temp.database
      .prepare('SELECT collected_at AS collectedAt FROM tiktok_rounds WHERE id = ?')
      .get(replaced.id.toValue())

    expect(found?.props.data).toEqual(data)
    expect(found?.props.savedAt).toEqual(savedAt)
    expect(found?.props.createdAt).toEqual(replaced.props.createdAt)
    expect(stored).toEqual({ collectedAt: '2026-12-10' })
    expect(other?.props).toEqual(untouched.props)
  })

  it('hides a round from another project', async () => {
    const otherProjectId = await createProject()
    const round = buildRound({ projectId: otherProjectId })
    await repository.create(round)

    const found = await repository.findInProject({ projectId, roundId: round.id })
    const rounds = await repository.listByProject(projectId)

    expect(found).toBeNull()
    expect(rounds).toEqual([])
  })
})
