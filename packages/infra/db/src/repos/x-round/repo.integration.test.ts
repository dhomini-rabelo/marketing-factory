import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID, createID } from '@domain/base'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XRound,
  XRoundDocumentData,
  XRoundDocumentKind,
  XRoundProps,
  XStageStatus,
  XTool,
} from '@domain/competitor-analysis'
import {
  makeXCategoryDocument,
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXCreatorsDocument,
  makeXRound,
  makeXRoundDocument,
  makeXSignal,
  makeXSynthesisDocument,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'
import { SqliteXRoundRepository } from '@infra/db/repos/x-round/repo'

const X_TABLES = ['x_round_competitors', 'x_round_documents', 'x_rounds']

describe('SqliteXRoundRepository', () => {
  let temp: TempDatabase
  let repository: SqliteXRoundRepository
  let projectId: ID

  async function createProject(name: string): Promise<ID> {
    const project = Project.create({
      name,
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: `${name} project`,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)

    return project.id
  }

  function createRound(overrides: Partial<XRoundProps> = {}): Promise<XRound> {
    return repository.createRound(makeXRound({ projectId, ...overrides }))
  }

  beforeEach(async () => {
    temp = createTempDatabase()
    repository = new SqliteXRoundRepository(temp.database)
    projectId = await createProject('Acme')
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads the round back keeping the offset of the start and the order of the competitors', async () => {
    const round = await createRound({
      tool: XTool.EXAMPLE,
      startedAt: '2026-12-26T23:30:00-03:00',
      note: 'Piloto só do primeiro',
      expectedCompetitors: [
        { name: 'Zeta', normalizedName: 'zeta' },
        { name: 'Ação', normalizedName: 'ação' },
      ],
    })

    const found = await repository.findRound({ projectId, roundId: round.id })

    expect(found?.id.isEqual(round.id)).toBe(true)
    expect(found?.props).toEqual(round.props)
  })

  it('reads a round without note back with a null note', async () => {
    const round = await createRound({ note: null })

    const found = await repository.findRound({ projectId, roundId: round.id })

    expect(found?.props.note).toBeNull()
  })

  it('does not find an unknown round or a round of another project', async () => {
    const otherProjectId = await createProject('Beta')
    const round = await createRound()

    expect(await repository.findRound({ projectId, roundId: createID() })).toBeNull()
    expect(await repository.findRound({ projectId: otherProjectId, roundId: round.id })).toBeNull()
    expect(await repository.listRounds(otherProjectId)).toEqual([])
  })

  it('lists every round of the project', async () => {
    const first = await createRound()
    const second = await createRound()

    const listed = await repository.listRounds(projectId)

    expect(listed.map((round) => round.id.toValue())).toEqual([
      first.id.toValue(),
      second.id.toValue(),
    ])
  })

  it('reads the competitor back equal to what was saved', async () => {
    const round = await createRound()
    const competitor = makeXCompetitorData({ roundId: round.id, name: 'Acme' })

    const result = await repository.saveCompetitor(competitor)
    const found = await repository.findCompetitor({ roundId: round.id, normalizedName: 'acme' })

    expect(result).toEqual({ wasCreated: true })
    expect(found?.id.isEqual(competitor.id)).toBe(true)
    expect(found?.props).toEqual(competitor.props)
    expect(await repository.findCompetitor({ roundId: round.id, normalizedName: 'beta' })).toBeNull()
  })

  it('reads a competitor saved before the reputation stage as partial, with the new fields empty', async () => {
    const round = await createRound()
    const document = makeXCompetitorDocument()
    const {
      brandReplySearch: _brandReplySearch,
      events: _events,
      stages: { reputation: _reputation, ...oldStages },
      ...oldDocument
    } = document
    const competitor = makeXCompetitorData({
      roundId: round.id,
      name: 'Acme',
      data: { ...oldDocument, stages: oldStages } as XCompetitorDocument,
    })
    await repository.saveCompetitor(competitor)

    const found = await repository.findCompetitor({ roundId: round.id, normalizedName: 'acme' })

    expect(found?.props.data).toEqual({
      ...document,
      status: XCollectionStatus.PARTIAL,
      stages: { ...document.stages, reputation: XStageStatus.NOT_STARTED },
      brandReplySearch: null,
      events: [],
    })
  })

  it('replaces the competitor saved again, keeping its id and its place in the list', async () => {
    const round = await createRound()
    const first = makeXCompetitorData({ roundId: round.id, name: 'Acme' })
    await repository.saveCompetitor(first)
    await repository.saveCompetitor(makeXCompetitorData({ roundId: round.id, name: 'Beta' }))

    const replacement = makeXCompetitorData({
      roundId: round.id,
      name: 'ACME',
      data: makeXCompetitorDocument({ status: XCollectionStatus.PARTIAL }),
      savedAt: new Date('2026-12-28T13:00:00.123Z'),
    })
    const result = await repository.saveCompetitor(replacement)
    const listed = await repository.listCompetitors(round.id)

    expect(result).toEqual({ wasCreated: false })
    expect(listed.map((competitor) => competitor.props.normalizedName)).toEqual(['acme', 'beta'])
    expect(listed[0].id.isEqual(first.id)).toBe(true)
    expect(listed[0].props).toEqual(replacement.props)
  })

  it('keeps the same competitor of two rounds apart', async () => {
    const first = await createRound()
    const second = await createRound()

    await repository.saveCompetitor(makeXCompetitorData({ roundId: first.id, name: 'Acme' }))
    const result = await repository.saveCompetitor(
      makeXCompetitorData({ roundId: second.id, name: 'Acme' }),
    )

    expect(result).toEqual({ wasCreated: true })
    expect(await repository.listCompetitors(first.id)).toHaveLength(1)
    expect(await repository.listCompetitors(second.id)).toHaveLength(1)
  })

  it('reads one document of each kind back equal to what was saved', async () => {
    const round = await createRound()
    const documents = [
      makeXRoundDocument({
        kind: XRoundDocumentKind.CREATORS,
        roundId: round.id,
        data: makeXCreatorsDocument(),
      }),
      makeXRoundDocument({
        kind: XRoundDocumentKind.CATEGORY,
        roundId: round.id,
        data: makeXCategoryDocument(),
      }),
      makeXRoundDocument({
        kind: XRoundDocumentKind.SYNTHESIS,
        roundId: round.id,
        data: makeXSynthesisDocument(),
      }),
    ]

    for (const document of documents) {
      expect(await repository.saveDocument(document)).toEqual({ wasCreated: true })
    }
    const listed = await repository.listDocuments(round.id)

    expect(listed.map((document) => document.props)).toEqual(
      documents.map((document) => document.props),
    )
  })

  async function saveAndReadOld<Kind extends XRoundDocumentKind>(kind: Kind, old: object) {
    const round = await createRound()
    await repository.saveDocument(
      makeXRoundDocument({
        kind,
        roundId: round.id,
        data: old as XRoundDocumentData[Kind],
      }),
    )
    const [found] = await repository.listDocuments(round.id)
    const stored = temp.database.prepare('SELECT data FROM x_round_documents').pluck().get()

    return { data: found.props.data, stored: JSON.parse(stored as string) }
  }

  function makeOldSignal() {
    const { itemUrl: _itemUrl, ...signal } = makeXSignal()

    return signal
  }

  it('reads creators saved before the item url with it empty, keeping what is stored', async () => {
    const old = { ...makeXCreatorsDocument(), signals: [makeOldSignal()] }

    const { data, stored } = await saveAndReadOld(XRoundDocumentKind.CREATORS, old)

    expect(data).toEqual({ ...old, signals: [{ ...old.signals[0], itemUrl: null }] })
    expect(stored).toEqual(old)
  })

  it('reads a category saved before the posts and terms as not read, keeping what is stored', async () => {
    const { posts: _posts, terms: _terms, ...category } = makeXCategoryDocument()
    const old = { ...category, signals: [makeOldSignal()] }

    const { data, stored } = await saveAndReadOld(XRoundDocumentKind.CATEGORY, old)

    expect(data).toEqual({
      ...old,
      signals: [{ ...old.signals[0], itemUrl: null }],
      posts: null,
      terms: null,
    })
    expect(stored).toEqual(old)
  })

  it('reads a synthesis of the previous format without inventing chapter or certainty', async () => {
    const conclusion = {
      title: 'Conclusão antiga',
      support: 'Apoio',
      forUs: 'Para nós',
      limit: 'Limite',
      evidence: [],
    }
    const gap = { title: 'Espaço antigo', why: 'Motivo', strength: 'strong', evidence: [] }
    const old = {
      writtenAt: '2026-12-20T12:00:00.000Z',
      conclusions: [conclusion],
      promiseGap: null,
      gaps: [gap],
      agenda: [],
      scripts: [],
      avoid: [],
      creatorsToContact: [],
      conversations: [],
    }

    const { data, stored } = await saveAndReadOld(XRoundDocumentKind.SYNTHESIS, old)

    expect(data).toEqual({
      ...old,
      conclusions: [{ ...conclusion, chapter: null, certainty: null, certaintyReason: null }],
      gaps: [{ ...gap, couldBeWrong: null }],
      publicQuotes: null,
      saturated: null,
    })
    expect(stored).toEqual(old)
  })

  it('replaces the document of the same kind, keeping its id, only in its round', async () => {
    const round = await createRound()
    const other = await createRound()
    const first = makeXRoundDocument({ kind: XRoundDocumentKind.CREATORS, roundId: round.id })
    await repository.saveDocument(first)
    await repository.saveDocument(
      makeXRoundDocument({ kind: XRoundDocumentKind.CREATORS, roundId: other.id }),
    )

    const replacement = makeXRoundDocument({
      kind: XRoundDocumentKind.CREATORS,
      roundId: round.id,
      data: makeXCreatorsDocument({ status: XCollectionStatus.PARTIAL }),
      savedAt: new Date('2026-12-28T13:00:00.456Z'),
    })
    const result = await repository.saveDocument(replacement)
    const listed = await repository.listDocuments(round.id)
    const untouched = await repository.listDocuments(other.id)

    expect(result).toEqual({ wasCreated: false })
    expect(listed).toHaveLength(1)
    expect(listed[0].id.isEqual(first.id)).toBe(true)
    expect(listed[0].props).toEqual(replacement.props)
    expect(untouched).toHaveLength(1)
    expect(untouched[0].props.data).toEqual(makeXCreatorsDocument())
  })

  it('refuses a competitor or a document of a round that does not exist', async () => {
    await expect(repository.saveCompetitor(makeXCompetitorData())).rejects.toThrow('FOREIGN KEY')
    await expect(
      repository.saveDocument(makeXRoundDocument({ kind: XRoundDocumentKind.CATEGORY })),
    ).rejects.toThrow('FOREIGN KEY')
  })

  it('gains the tables when an older database is opened, keeping what it already had', async () => {
    temp.database.exec(
      'DROP TABLE x_round_documents; DROP TABLE x_round_competitors; DROP TABLE x_rounds;',
    )

    const reopened = temp.reopen()
    const tables = reopened
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name GLOB 'x_*' ORDER BY name")
      .pluck()
      .all()
    const project = await new SqliteProjectRepository(reopened).getOrThrow(projectId)

    expect(tables).toEqual(X_TABLES)
    expect(project.props.name).toBe('Acme')
  })
})
