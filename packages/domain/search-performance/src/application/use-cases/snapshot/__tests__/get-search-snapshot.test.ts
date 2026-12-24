import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/search-performance/application/__tests__/factories/project'
import { makeSearchSnapshotInput } from '@domain/search-performance/application/__tests__/factories/search-snapshot'
import { InMemoryProjectRepository } from '@domain/search-performance/application/__tests__/repositories/project'
import { InMemorySearchSnapshotRepository } from '@domain/search-performance/application/__tests__/repositories/search-snapshot'
import { SearchSnapshotWarningCheck } from '@domain/search-performance/application/use-cases/snapshot/check-search-snapshot'
import { GetSearchSnapshotUseCase } from '@domain/search-performance/application/use-cases/snapshot/get-search-snapshot'
import { SaveSearchSnapshotUseCase } from '@domain/search-performance/application/use-cases/snapshot/save-search-snapshot'
import { SearchSnapshotInput } from '@domain/search-performance/application/validation/search-snapshot'
import { Project } from '@domain/projects'

describe('GetSearchSnapshotUseCase', () => {
  let snapshotRepository: InMemorySearchSnapshotRepository
  let project: Project
  let saveSnapshot: SaveSearchSnapshotUseCase
  let sut: GetSearchSnapshotUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    snapshotRepository = new InMemorySearchSnapshotRepository()
    project = makeProject()
    projectRepository.items.push(project)
    const repos = { project: projectRepository, searchSnapshot: snapshotRepository }
    saveSnapshot = new SaveSearchSnapshotUseCase(repos)
    sut = new GetSearchSnapshotUseCase(repos)
  })

  const save = async (overrides: Partial<SearchSnapshotInput> = {}) => {
    const { snapshot } = await saveSnapshot.execute({
      projectId: project.id.toValue(),
      ...makeSearchSnapshotInput(overrides),
    })

    return snapshot
  }

  const read = (snapshotId: string) =>
    sut.execute({ projectId: project.id.toValue(), snapshotId })

  describe('T06 resolves the snapshot', () => {
    it('reads the snapshot with the latest collection date for latest', async () => {
      await save({ collectedAt: '2026-11-10', periodEnd: '2026-10-28' })
      const newest = await save({ collectedAt: '2026-11-20' })
      await save({ collectedAt: '2026-11-05' })

      const { snapshot } = await read('latest')

      expect(snapshot.id.isEqual(newest.id)).toBe(true)
    })

    it('reads the last saved snapshot when two share the collection date', async () => {
      await save({ collectedAt: '2026-11-10' })
      const corrected = await save({ collectedAt: '2026-11-10' })

      const { snapshot } = await read('latest')

      expect(snapshot.id.isEqual(corrected.id)).toBe(true)
    })

    it('reads the chosen snapshot by id', async () => {
      const older = await save({ collectedAt: '2026-11-01' })
      await save({ collectedAt: '2026-11-20' })

      const { snapshot } = await read(older.id.toValue())

      expect(snapshot.id.isEqual(older.id)).toBe(true)
    })

    it('fails with SEARCH_SNAPSHOT_NOT_FOUND for an unknown id and for latest without snapshots', async () => {
      await expect(read(createID().toValue())).rejects.toMatchObject({
        response: { code: 'SEARCH_SNAPSHOT_NOT_FOUND' },
      })

      await expect(read('latest')).rejects.toMatchObject({
        response: { code: 'SEARCH_SNAPSHOT_NOT_FOUND' },
      })
    })
  })

  describe('T07 near top ten', () => {
    const metrics = { clicks: 0, ctr: 0 }

    it('keeps positions 8 to 20 with impressions and drops the rest', async () => {
      await save({
        queries: [
          { query: 'p8', ...metrics, impressions: 10, position: 8 },
          { query: 'p20', ...metrics, impressions: 10, position: 20 },
          { query: 'p7.9', ...metrics, impressions: 10, position: 7.9 },
          { query: 'p20.1', ...metrics, impressions: 10, position: 20.1 },
          { query: 'no impressions', ...metrics, impressions: 0, position: 12 },
        ],
        totals: { clicks: 10, impressions: 100, ctr: 10, position: 12 },
      })

      const { nearTopTen } = await read('latest')

      expect(nearTopTen.queries.map((row) => row.query)).toEqual(['p20', 'p8'])
    })

    it('orders by impressions, then clicks, then alphabetically, for queries and pages', async () => {
      await save({
        queries: [
          { query: 'zeta', clicks: 1, ctr: 10, impressions: 10, position: 10 },
          { query: 'beta', clicks: 1, ctr: 10, impressions: 10, position: 10 },
          { query: 'alfa', clicks: 2, ctr: 20, impressions: 10, position: 10 },
          { query: 'top', clicks: 1, ctr: 1, impressions: 100, position: 10 },
        ],
        pages: [
          { page: 'https://bancada.test/b', clicks: 0, ctr: 0, impressions: 5, position: 15 },
          { page: 'https://bancada.test/a', clicks: 0, ctr: 0, impressions: 5, position: 15 },
          { page: 'https://bancada.test/c', clicks: 0, ctr: 0, impressions: 9, position: 15 },
        ],
        totals: { clicks: 10, impressions: 1000, ctr: 1, position: 12 },
      })

      const { nearTopTen } = await read('latest')

      expect(nearTopTen.queries.map((row) => row.query)).toEqual(['top', 'alfa', 'beta', 'zeta'])
      expect(nearTopTen.pages.map((row) => row.page)).toEqual([
        'https://bancada.test/c',
        'https://bancada.test/a',
        'https://bancada.test/b',
      ])
    })

    it('returns empty lists when no row qualifies', async () => {
      await save({
        queries: [{ query: 'x', clicks: 1, ctr: 10, impressions: 10, position: 3 }],
        pages: [],
      })

      const { nearTopTen } = await read('latest')

      expect(nearTopTen).toEqual({ queries: [], pages: [] })
    })
  })

  describe('T08 warnings on read', () => {
    it('warns when the CTR does not match clicks over impressions', async () => {
      await save({
        queries: [
          { query: 'a', clicks: 40, impressions: 800, ctr: 9, position: 9.4 },
          { query: 'b', clicks: 10, impressions: 500, ctr: 2, position: 17.1 },
        ],
      })

      const { warnings } = await read('latest')

      expect(warnings).toEqual([
        expect.objectContaining({
          check: SearchSnapshotWarningCheck.CTR_MISMATCH,
          list: 'queries',
          rows: 1,
        }),
      ])
    })

    it('warns when the reasons do not add up to the not indexed pages', async () => {
      await save({
        indexing: { indexed: 80, notIndexed: 30, reasons: [{ reason: 'Soft 404', pages: 5 }] },
      })

      const { warnings } = await read('latest')

      expect(warnings).toEqual([
        expect.objectContaining({
          check: SearchSnapshotWarningCheck.REASONS_SUM,
          reasonsSum: 5,
          notIndexed: 30,
        }),
      ])
    })

    it('warns when the property differs from the previous snapshot', async () => {
      await save({ collectedAt: '2026-10-30', property: 'sc-domain:bancada.test' })
      const latest = await save({
        collectedAt: '2026-11-02',
        property: 'https://www.bancada.test/',
      })

      const { warnings } = await read(latest.id.toValue())

      expect(warnings).toEqual([
        expect.objectContaining({
          check: SearchSnapshotWarningCheck.PROPERTY_CHANGED,
          previousProperty: 'sc-domain:bancada.test',
          property: 'https://www.bancada.test/',
        }),
      ])
    })

    it('has no warning for the factory input and none for the first snapshot', async () => {
      await save()

      const { warnings } = await read('latest')

      expect(warnings).toEqual([])
    })
  })
})
