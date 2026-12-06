import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { SearchSnapshot, SearchSnapshotProps } from '@domain/search-performance'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'
import { SqliteSearchSnapshotRepository } from '@infra/db/repos/search-snapshot/repo'

const ROWS = 1000
const SNAPSHOT_TABLES = [
  'search_snapshots',
  'search_snapshot_queries',
  'search_snapshot_pages',
  'search_snapshot_reasons',
]

describe('SqliteSearchSnapshotRepository', () => {
  let temp: TempDatabase
  let repository: SqliteSearchSnapshotRepository
  let projectId: ID

  function buildRows(prefix: string, count = ROWS) {
    return Array.from({ length: count }, (_, index) => ({
      clicks: index % 7,
      impressions: 10 + index,
      ctr: 2.13 + index / 1000,
      position: 8.37 + index / 100,
      [prefix]: `${prefix}-${index}`,
    }))
  }

  function buildSnapshot(overrides: Partial<SearchSnapshotProps> = {}): SearchSnapshot {
    return SearchSnapshot.create({
      projectId,
      property: 'sc-domain:acme.test',
      collectedAt: new Date('2026-11-02T00:00:00.000Z'),
      periodStart: new Date('2026-10-01T00:00:00.000Z'),
      periodEnd: new Date('2026-10-28T00:00:00.000Z'),
      totals: { clicks: 5230, impressions: 245000, ctr: 2.13, position: 14.7 },
      queries: buildRows('query') as SearchSnapshotProps['queries'],
      pages: buildRows('page') as SearchSnapshotProps['pages'],
      indexing: {
        indexed: 412,
        notIndexed: 88,
        reasons: [
          { reason: 'Crawled, currently not indexed', pages: 50 },
          { reason: 'Duplicate without user-selected canonical', pages: 38 },
        ],
      },
      createdAt: new Date('2026-11-02T10:00:00.000Z'),
      ...overrides,
    })
  }

  function countRows(table: string): number {
    return (temp.database.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as { count: number })
      .count
  }

  beforeEach(async () => {
    temp = createTempDatabase()
    repository = new SqliteSearchSnapshotRepository(temp.database)

    const project = Project.create({
      name: 'Acme',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Acme project',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)
    projectId = project.id
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads a snapshot with 1000 queries and 1000 pages back equal, with decimals, property, indexing and calendar days', async () => {
    const snapshot = buildSnapshot()

    await repository.createSnapshot(snapshot)
    const found = await repository.findSnapshot({ projectId, snapshotId: snapshot.id })

    expect(found?.id.isEqual(snapshot.id)).toBe(true)
    expect(found?.props.queries).toHaveLength(ROWS)
    expect(found?.props.pages).toHaveLength(ROWS)
    expect(found?.props.queries).toEqual(snapshot.props.queries)
    expect(found?.props.pages).toEqual(snapshot.props.pages)
    expect(found?.props.queries[999]).toMatchObject({ ctr: 3.129, position: 18.36 })
    expect(found?.props.property).toBe('sc-domain:acme.test')
    expect(found?.props.indexing).toEqual(snapshot.props.indexing)
    expect(found?.props.totals).toEqual(snapshot.props.totals)
    expect(found?.props.periodStart.toISOString().slice(0, 10)).toBe('2026-10-01')
    expect(found?.props.periodEnd.toISOString().slice(0, 10)).toBe('2026-10-28')
    expect(found?.props.collectedAt.toISOString().slice(0, 10)).toBe('2026-11-02')
    expect(found?.props.createdAt).toEqual(snapshot.props.createdAt)
  })

  it('reads a snapshot without indexing back as null', async () => {
    const snapshot = buildSnapshot({ indexing: null, queries: [], pages: [] })

    await repository.createSnapshot(snapshot)
    const found = await repository.findSnapshot({ projectId, snapshotId: snapshot.id })

    expect(found?.props.indexing).toBeNull()
    expect(countRows('search_snapshot_reasons')).toBe(0)
  })

  it('writes nothing when the insert fails in the middle of the lists', async () => {
    const snapshot = buildSnapshot()
    ;(snapshot.props.pages[500] as unknown as { page: string | null }).page = null

    await expect(repository.createSnapshot(snapshot)).rejects.toThrow()

    SNAPSHOT_TABLES.forEach((table) => expect(countRows(table)).toBe(0))
    expect(await repository.findSnapshot({ projectId })).toBeNull()
  })

  it('finds the latest by collection day and, on a tie, the last one written', async () => {
    const older = await repository.createSnapshot(
      buildSnapshot({ collectedAt: new Date('2026-10-02T00:00:00.000Z'), queries: [], pages: [] }),
    )
    const first = await repository.createSnapshot(buildSnapshot({ queries: [], pages: [] }))
    const second = await repository.createSnapshot(
      buildSnapshot({ property: 'https://acme.test/', queries: [], pages: [] }),
    )

    const latest = await repository.findSnapshot({ projectId })
    const headers = await repository.listSnapshotHeaders(projectId)

    expect(latest?.id.isEqual(second.id)).toBe(true)
    expect(headers.map((header) => header.id.toValue())).toEqual([
      second.id.toValue(),
      first.id.toValue(),
      older.id.toValue(),
    ])
    expect(headers[0].property).toBe('https://acme.test/')
    expect(headers[0].collectedAt.toISOString().slice(0, 10)).toBe('2026-11-02')
  })
})
