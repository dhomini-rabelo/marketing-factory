import { beforeEach, describe, expect, it } from 'vitest'
import { DomainError, createID } from '@domain/base'
import { makeProject } from '@domain/search-performance/application/__tests__/factories/project'
import {
  makePageRows,
  makeQueryRows,
  makeSearchSnapshotInput,
} from '@domain/search-performance/application/__tests__/factories/search-snapshot'
import { InMemoryProjectRepository } from '@domain/search-performance/application/__tests__/repositories/project'
import { InMemorySearchSnapshotRepository } from '@domain/search-performance/application/__tests__/repositories/search-snapshot'
import { SearchPerformanceErrorCode } from '@domain/search-performance/application/errors/search-performance-error-code'
import { SaveSearchSnapshotUseCase } from '@domain/search-performance/application/use-cases/snapshot/save-search-snapshot'
import { SearchSnapshotInput } from '@domain/search-performance/application/validation/search-snapshot'
import { FieldsValidationError, Project } from '@domain/projects'

describe('SaveSearchSnapshotUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let snapshotRepository: InMemorySearchSnapshotRepository
  let project: Project
  let sut: SaveSearchSnapshotUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    snapshotRepository = new InMemorySearchSnapshotRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new SaveSearchSnapshotUseCase({
      project: projectRepository,
      searchSnapshot: snapshotRepository,
    })
  })

  const save = (overrides: Partial<SearchSnapshotInput> = {}) =>
    sut.execute({ projectId: project.id.toValue(), ...makeSearchSnapshotInput(overrides) })

  const readIssues = async (overrides: Partial<SearchSnapshotInput>) => {
    const error = await save(overrides).catch((caught) => caught)

    expect(error).toBeInstanceOf(FieldsValidationError)
    expect(snapshotRepository.snapshots).toEqual([])

    return (error as FieldsValidationError).fields
  }

  it('T01 saves the snapshot with the sent period, property, numbers and indexing', async () => {
    const input = makeSearchSnapshotInput()

    const { snapshot, warnings } = await save()

    expect(snapshot.props.projectId.isEqual(project.id)).toBe(true)
    expect(snapshot.props.property).toBe(input.property)
    expect(snapshot.props.collectedAt).toEqual(new Date('2026-11-02'))
    expect(snapshot.props.periodStart).toEqual(new Date('2026-10-01'))
    expect(snapshot.props.periodEnd).toEqual(new Date('2026-10-28'))
    expect(snapshot.props.totals).toEqual(input.totals)
    expect(snapshot.props.queries).toEqual(input.queries)
    expect(snapshot.props.pages).toEqual(input.pages)
    expect(snapshot.props.indexing).toEqual(input.indexing)
    expect(warnings).toEqual([])
    expect(snapshotRepository.snapshots).toHaveLength(1)
  })

  it('T02 saves a snapshot without indexing and keeps it null', async () => {
    const { snapshot } = await save({ indexing: null })

    expect(snapshot.props.indexing).toBeNull()
    expect(snapshotRepository.snapshots).toHaveLength(1)
  })

  describe('T03 refuses the impossible and saves nothing', () => {
    const baseQuery = { query: 'a', clicks: 1, impressions: 10, ctr: 10, position: 9 }

    it('refuses a negative number in a query row', async () => {
      const fields = await readIssues({
        queries: [{ ...baseQuery, impressions: -1, clicks: 0, ctr: 0 }],
        totals: { clicks: 10, impressions: 100, ctr: 10, position: 9 },
      })

      expect(fields).toContainEqual({
        field: 'queries[0].impressions',
        code: SearchPerformanceErrorCode.NEGATIVE_NUMBER,
      })
    })

    it('refuses clicks above impressions in the totals', async () => {
      const fields = await readIssues({
        totals: { clicks: 50, impressions: 10, ctr: 100, position: 9 },
        queries: [],
        pages: [],
      })

      expect(fields).toContainEqual({
        field: 'totals.clicks',
        code: SearchPerformanceErrorCode.CLICKS_ABOVE_IMPRESSIONS,
      })
    })

    it('refuses clicks above impressions in a page row', async () => {
      const fields = await readIssues({
        pages: [
          { page: 'https://bancada.test/a', clicks: 1, impressions: 10, ctr: 10, position: 9 },
          { page: 'https://bancada.test/b', clicks: 5, impressions: 2, ctr: 50, position: 9 },
        ],
      })

      expect(fields).toContainEqual({
        field: 'pages[1].clicks',
        code: SearchPerformanceErrorCode.CLICKS_ABOVE_IMPRESSIONS,
      })
    })

    it('refuses a position below 1 with impressions', async () => {
      const fields = await readIssues({
        queries: [
          { ...baseQuery },
          { query: 'b', clicks: 0, impressions: 5, ctr: 0, position: 0.5 },
        ],
      })

      expect(fields).toContainEqual({
        field: 'queries[1].position',
        code: SearchPerformanceErrorCode.POSITION_BELOW_ONE,
      })
    })

    it.each([101, -1])('refuses a CTR of %s in the totals', async (ctr) => {
      const fields = await readIssues({
        totals: { clicks: 120, impressions: 4000, ctr, position: 14.2 },
      })

      expect(fields).toContainEqual({
        field: 'totals.ctr',
        code: SearchPerformanceErrorCode.CTR_OUT_OF_RANGE,
      })
    })

    it('refuses a period that ends before it starts', async () => {
      const fields = await readIssues({ periodStart: '2026-10-28', periodEnd: '2026-10-01' })

      expect(fields).toContainEqual({
        field: 'periodEnd',
        code: SearchPerformanceErrorCode.END_BEFORE_START,
      })
    })

    it('refuses a period that ends after the collection date', async () => {
      const fields = await readIssues({ collectedAt: '2026-10-20', periodEnd: '2026-10-28' })

      expect(fields).toContainEqual({
        field: 'periodEnd',
        code: SearchPerformanceErrorCode.END_AFTER_COLLECTION,
      })
    })

    it('refuses queries whose clicks add up above the totals', async () => {
      const fields = await readIssues({
        totals: { clicks: 10, impressions: 4000, ctr: 0.25, position: 14.2 },
      })

      expect(fields).toContainEqual({
        field: 'totals.clicks',
        code: SearchPerformanceErrorCode.SUM_ABOVE_TOTAL,
        variables: ['50'],
      })
    })

    it('refuses a negative indexing number', async () => {
      const fields = await readIssues({
        indexing: { indexed: -1, notIndexed: 0, reasons: [] },
      })

      expect(fields).toContainEqual({
        field: 'indexing.indexed',
        code: SearchPerformanceErrorCode.NEGATIVE_NUMBER,
      })
    })
  })

  describe('T04 limits each list to 1000 rows', () => {
    it('refuses 1001 queries and 1001 pages without checking their rows', async () => {
      const fields = await readIssues({
        queries: makeQueryRows(1001),
        pages: makePageRows(1001),
      })

      expect(fields).toContainEqual({
        field: 'queries',
        code: SearchPerformanceErrorCode.TOO_MANY_ROWS,
        variables: ['1000'],
      })
      expect(fields).toContainEqual({
        field: 'pages',
        code: SearchPerformanceErrorCode.TOO_MANY_ROWS,
        variables: ['1000'],
      })
      expect(fields).toHaveLength(2)
    })

    it('saves 1000 queries and 1000 pages when the totals cover the sums', async () => {
      await save({
        queries: makeQueryRows(1000),
        pages: makePageRows(1000),
        totals: { clicks: 0, impressions: 1000, ctr: 0, position: 15 },
      })

      expect(snapshotRepository.snapshots).toHaveLength(1)
    })
  })

  it('T05 refuses an unknown project and saves nothing', async () => {
    const error = await sut
      .execute({ projectId: createID().toValue(), ...makeSearchSnapshotInput() })
      .catch((caught) => caught)

    expect(error).toBeInstanceOf(DomainError)
    expect(error.response.code).toBe('PROJECT_NOT_FOUND')
    expect(snapshotRepository.snapshots).toEqual([])
  })
})
