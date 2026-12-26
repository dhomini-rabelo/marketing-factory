import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import { LinkedinAnalysis, LinkedinAnalysisPayload } from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteLinkedinAnalysisRepository } from '@infra/db/repos/linkedin-analysis/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

function buildPayload(overrides: Partial<LinkedinAnalysisPayload> = {}): LinkedinAnalysisPayload {
  return {
    schema: 'linkedin-analysis/1',
    analyzedAt: '2026-12-25T10:00:00-03:00',
    collectedAt: '2026-12-24T15:20:00-03:00',
    collectionFolder: 'coletas/2026-12-24-2',
    competitors: ['Alfa'],
    missingCompetitors: ['Beta'],
    opening: {
      question: 'O que a amostra sustenta?',
      answer: 'Texto com acento: ação',
      certainty: 'média',
      certaintyReason: 'Amostra pequena',
      unknowns: [{ item: 'Receita', searchedIn: 'Posts' }],
    },
    conclusions: [
      {
        text: 'Carrosséis dominam',
        kind: 'fact',
        certainty: 'alta',
        evidences: [
          {
            statement: 'P1 tem 31 comentários',
            ref: 'P1',
            url: 'https://www.linkedin.com/feed/update/urn:li:activity:1/',
          },
        ],
      },
    ],
    base: { files: [{ name: 'alfa.json', use: 'Posts' }], samples: [] },
    competitorReports: [
      {
        competitor: 'Alfa',
        sections: [
          {
            id: 'formats',
            title: 'Formatos',
            blocks: [
              { type: 'table', columns: ['Formato', 'Posts'], rows: [['Carrossel', '12']] },
            ],
          },
        ],
      },
    ],
    crossCompetitor: { status: 'not_possible', blocks: [] },
    recommendation: { intro: 'Testar', items: [] },
    confidence: { rows: [], nullFields: null, divergences: [] },
    missing: [],
    assumptions: [],
    ...overrides,
  }
}

describe('SqliteLinkedinAnalysisRepository', () => {
  let temp: TempDatabase
  let repository: SqliteLinkedinAnalysisRepository
  let projectId: ID

  function buildAnalysis(
    overrides: { projectId?: ID; data?: LinkedinAnalysisPayload; savedAt?: string } = {},
  ): LinkedinAnalysis {
    return LinkedinAnalysis.create({
      projectId: overrides.projectId ?? projectId,
      data: overrides.data ?? buildPayload(),
      savedAt: overrides.savedAt ?? '2026-12-25T13:00:00.000Z',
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
    repository = new SqliteLinkedinAnalysisRepository(temp.database)
    projectId = await createProject()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('round-trips the payload and the save time', async () => {
    const payload = buildPayload()

    const saved = await repository.replaceForProject(buildAnalysis({ data: payload }))
    const found = await repository.findByProject(projectId)

    expect(saved.wasCreated).toBe(true)
    expect(found?.props.data).toEqual(payload)
    expect(found?.props.savedAt).toBe('2026-12-25T13:00:00.000Z')
    expect(found?.props.projectId).toEqual(projectId)
  })

  it('replaces by project keeping a single row and the first id', async () => {
    const first = await repository.replaceForProject(buildAnalysis())
    const newer = buildPayload({ collectionFolder: 'coletas/2026-12-30-1' })
    const second = await repository.replaceForProject(
      buildAnalysis({ data: newer, savedAt: '2026-12-30T10:00:00.000Z' }),
    )

    const rows = temp.database.prepare('SELECT COUNT(*) AS total FROM linkedin_analyses').get() as {
      total: number
    }

    expect(first.wasCreated).toBe(true)
    expect(second.wasCreated).toBe(false)
    expect(second.data.id).toEqual(first.data.id)
    expect(second.data.props.data.collectionFolder).toBe('coletas/2026-12-30-1')
    expect(second.data.props.savedAt).toBe('2026-12-30T10:00:00.000Z')
    expect(rows.total).toBe(1)
  })

  it('isolates the analysis of each project', async () => {
    const otherProjectId = await createProject()

    await repository.replaceForProject(buildAnalysis())
    await repository.replaceForProject(
      buildAnalysis({
        projectId: otherProjectId,
        data: buildPayload({ collectionFolder: 'coletas/outra' }),
      }),
    )

    expect((await repository.findByProject(projectId))?.props.data.collectionFolder).toBe(
      'coletas/2026-12-24-2',
    )
    expect((await repository.findByProject(otherProjectId))?.props.data.collectionFolder).toBe(
      'coletas/outra',
    )
  })

  it('creates the table when an existing database without it is opened again', async () => {
    temp.database.exec('DROP TABLE linkedin_analyses')

    const reopened = new SqliteLinkedinAnalysisRepository(temp.reopen())
    await reopened.replaceForProject(buildAnalysis())

    expect((await reopened.findByProject(projectId))?.props.data.schema).toBe('linkedin-analysis/1')
  })

  it('returns null for a project without analysis', async () => {
    expect(await repository.findByProject(projectId)).toBeNull()
  })
})
