import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID, ID } from '@domain/base'
import {
  ResearchMaterial,
  ResearchMaterialItem,
  ResearchMaterialKind,
  ResearchName,
  YoutubeCollection,
} from '@domain/competitor-analysis'
import { makeResearchMaterialItem } from '@domain/competitor-analysis/application/__tests__/factories/research-material'
import { makeYoutubeCollection } from '@domain/competitor-analysis/application/__tests__/factories/youtube-collection'
import { Document, Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteDocumentRepository } from '@infra/db/repos/document/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'
import { SqliteResearchMaterialRepository } from '@infra/db/repos/research-material/repo'
import { SqliteYoutubeCollectionRepository } from '@infra/db/repos/youtube-collection/repo'

function buildProject(name: string) {
  return Project.create({
    name,
    platform: ProjectPlatform.WEB,
    phase: ProjectPhase.NO_CUSTOMERS,
    description: 'Padaria de bairro em Portugal',
    createdAt: new Date(),
    updatedAt: new Date(),
  })
}

function buildMaterial(
  projectId: ID,
  overrides: Partial<ResearchMaterialItem> & { research?: ResearchName } = {},
) {
  const { research = ResearchName.YOUTUBE, ...item } = overrides

  return ResearchMaterial.create({ ...makeResearchMaterialItem(item), projectId, research })
}

describe('SqliteResearchMaterialRepository', () => {
  let temporary: TempDatabase
  let repository: SqliteResearchMaterialRepository
  let project: Project

  beforeEach(async () => {
    temporary = createTempDatabase()
    repository = new SqliteResearchMaterialRepository(temporary.database)
    project = buildProject('Padaria')
    await new SqliteProjectRepository(temporary.database).create(project)
  })

  afterEach(() => {
    temporary.dispose()
  })

  function countRows() {
    return temporary.database.prepare('SELECT COUNT(*) FROM research_materials').pluck().get()
  }

  function scope(research = ResearchName.YOUTUBE) {
    return { projectId: project.id, research }
  }

  it('opens a database without the table and keeps what it already had', async () => {
    temporary.database.exec('DROP TABLE IF EXISTS research_materials')
    await new SqliteDocumentRepository(temporary.database).saveByTitle(
      Document.create({
        projectId: project.id,
        slug: 'plano',
        title: 'Plano',
        description: 'Plano da padaria',
        body: '# Plano',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    )
    await new SqliteYoutubeCollectionRepository(temporary.database).replaceForProject(
      YoutubeCollection.create({ projectId: project.id, document: makeYoutubeCollection() }),
    )
    const read = (database: TempDatabase['database']) => ({
      rows: ['projects', 'documents', 'youtube_collections'].map((table) =>
        database.prepare(`SELECT * FROM ${table}`).all(),
      ),
      tables: database
        .prepare(
          `SELECT name, sql FROM sqlite_master
           WHERE type = 'table' AND name != 'research_materials' ORDER BY name`,
        )
        .all(),
    })
    const before = read(temporary.database)

    const reopened = temporary.reopen()

    expect(read(reopened)).toEqual(before)
    expect(before.rows.map((rows) => rows.length)).toEqual([1, 1, 1])
    expect(reopened.prepare('SELECT COUNT(*) FROM research_materials').pluck().get()).toBe(0)
  })

  it('replaces the item of the same key and keeps the ones left out', async () => {
    const first = buildMaterial(project.id, { itemKey: 'first' })
    await repository.saveMany([first, buildMaterial(project.id, { itemKey: 'second' })])

    const result = await repository.saveMany([
      buildMaterial(project.id, { itemKey: 'first', title: 'Pão novo' }),
    ])
    const found = await repository.findById({ ...scope(), id: first.id })

    expect(result).toEqual({ created: 0, updated: 1 })
    expect(found?.props.title).toBe('Pão novo')
    expect(countRows()).toBe(2)
  })

  it('keeps the last item when the same key comes twice in one save', async () => {
    const first = buildMaterial(project.id)

    const result = await repository.saveMany([first, buildMaterial(project.id, { title: 'Pão novo' })])
    const found = await repository.findById({ ...scope(), id: first.id })

    expect(result).toEqual({ created: 1, updated: 1 })
    expect(found?.props.title).toBe('Pão novo')
    expect(countRows()).toBe(1)
  })

  it('adds nothing when the same key comes twice with different content in one batch', async () => {
    const result = await repository.addMissing([
      buildMaterial(project.id),
      buildMaterial(project.id, { title: 'Pão novo' }),
    ])

    expect(result.added).toBe(0)
    expect(result.conflicts).toHaveLength(1)
    expect(countRows()).toBe(0)
  })

  it('saves nothing when one item of the batch fails', async () => {
    const orphan = buildMaterial(createID('missing-project'), { itemKey: 'orphan' })

    await expect(repository.saveMany([buildMaterial(project.id), orphan])).rejects.toThrow(
      'FOREIGN KEY constraint failed',
    )
    expect(countRows()).toBe(0)
  })

  it('does not touch the same item of another project', async () => {
    const other = buildProject('Talho')
    await new SqliteProjectRepository(temporary.database).create(other)
    const untouched = buildMaterial(other.id)
    await repository.saveMany([untouched])

    const result = await repository.saveMany([buildMaterial(project.id, { title: 'Pão novo' })])
    const found = await repository.findById({ ...scope(), projectId: other.id, id: untouched.id })

    expect(result).toEqual({ created: 1, updated: 0 })
    expect(found?.props).toEqual(untouched.props)
  })

  it('keeps the same key in two kinds as two rows', async () => {
    await repository.saveMany([
      buildMaterial(project.id),
      buildMaterial(project.id, { kind: ResearchMaterialKind.VIDEO, data: { details: [] } }),
    ])

    expect(countRows()).toBe(2)
    await expect(repository.countByKind(scope())).resolves.toEqual([
      { kind: ResearchMaterialKind.TRANSCRIPT, count: 1 },
      { kind: ResearchMaterialKind.VIDEO, count: 1 },
    ])
  })

  it('adds two researches at once and nothing the second time', async () => {
    const batch = () => [
      buildMaterial(project.id),
      buildMaterial(project.id, { research: ResearchName.REDDIT, kind: ResearchMaterialKind.POST }),
    ]

    await expect(repository.addMissing(batch())).resolves.toEqual({
      added: 2,
      alreadySaved: 0,
      conflicts: [],
    })
    await expect(repository.addMissing(batch())).resolves.toEqual({
      added: 0,
      alreadySaved: 2,
      conflicts: [],
    })
    expect(countRows()).toBe(2)
  })

  it.each([
    ['title', { title: 'Outro' }],
    ['link', { link: 'https://www.youtube.com/watch?v=other' }],
    ['collection day', { collectedAt: null }],
    ['data', { data: { details: [] } }],
  ])('adds nothing when the %s of a saved item differs', async (_field, difference) => {
    const saved = buildMaterial(project.id)
    await repository.addMissing([saved])

    const result = await repository.addMissing([
      buildMaterial(project.id, { itemKey: 'new' }),
      buildMaterial(project.id, difference),
    ])

    expect(result).toEqual({
      added: 0,
      alreadySaved: 0,
      conflicts: [
        {
          research: ResearchName.YOUTUBE,
          kind: ResearchMaterialKind.TRANSCRIPT,
          id: saved.id.toValue(),
        },
      ],
    })
    expect(countRows()).toBe(1)
  })

  it('takes the same data written in another field order as equal', async () => {
    await repository.addMissing([
      buildMaterial(project.id, { data: { details: [{ label: 'views', value: 10 }] } }),
    ])

    const result = await repository.addMissing([
      buildMaterial(project.id, { data: { details: [{ value: 10, label: 'views' }] } }),
    ])

    expect(result).toEqual({ added: 0, alreadySaved: 1, conflicts: [] })
  })

  it.each<[string, ResearchMaterialItem['data']]>([
    ['transcript', { language: 'pt', origin: 'manual', segments: [{ startSeconds: 1.5, text: 'Olá' }] }],
    [
      'comments',
      {
        comments: [
          {
            position: 1,
            text: 'Muito bom',
            likes: null,
            isReply: false,
            isFromChannelOwner: true,
            publishedAt: null,
          },
        ],
      },
    ],
    [
      'details',
      {
        details: [
          { label: 'texto', value: 'a' },
          { label: 'número', value: 0 },
          { label: 'booleano', value: false },
          { label: 'nulo', value: null },
        ],
      },
    ],
  ])('gives back %s data and null link and day after reopening', async (_format, data) => {
    const material = buildMaterial(project.id, { data, title: null, link: null, collectedAt: null })
    await repository.saveMany([material])

    const found = await new SqliteResearchMaterialRepository(temporary.reopen()).findById({
      ...scope(),
      id: material.id,
    })

    expect(found?.props).toEqual(material.props)
  })

  it('lists one page of a kind in key order without the data', async () => {
    const second = buildMaterial(project.id, { itemKey: 'b' })
    const third = buildMaterial(project.id, { itemKey: 'c' })
    await repository.saveMany([
      third,
      buildMaterial(project.id, { itemKey: 'a' }),
      second,
      buildMaterial(project.id, { itemKey: 'a', kind: ResearchMaterialKind.VIDEO }),
      buildMaterial(project.id, { itemKey: 'a', research: ResearchName.TIKTOK }),
    ])

    const page = await repository.listPage({
      ...scope(),
      kind: ResearchMaterialKind.TRANSCRIPT,
      offset: 1,
      limit: 2,
    })

    expect(page.total).toBe(3)
    expect(page.items).toEqual(
      [second, third].map(({ id, props }) => {
        const { data: _data, ...summary } = props
        return { id, ...summary }
      }),
    )
  })

  it('gives null for an item of another research or an unknown id', async () => {
    const material = buildMaterial(project.id)
    await repository.saveMany([material])

    await expect(
      repository.findById({ ...scope(ResearchName.REDDIT), id: material.id }),
    ).resolves.toBeNull()
    await expect(repository.findById({ ...scope(), id: createID() })).resolves.toBeNull()
  })

  it('refuses a row with an unknown kind', async () => {
    const material = buildMaterial(project.id)
    await repository.saveMany([material])
    temporary.database.prepare("UPDATE research_materials SET kind = 'podcast'").run()

    await expect(repository.findById({ ...scope(), id: material.id })).rejects.toMatchObject({
      response: { code: 'INVALID_ENUM_MEMBER' },
    })
  })
})
