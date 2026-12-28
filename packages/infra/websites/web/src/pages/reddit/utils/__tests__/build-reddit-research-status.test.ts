import { describe, expect, it } from 'vitest'
import type { DocumentSummary } from '@/api/models/document'
import { buildRedditResearchStatus } from '@/pages/reddit/utils/build-reddit-research-status'

const EARLIER = '2026-03-01T12:00:00.000Z'
const LATER = '2026-03-02T12:00:00.000Z'
const COMPLETE = 'Coleta completa do Reddit: 40 conversas'
const PARTIAL = 'Coleta parcial do Reddit: 12 conversas'

function buildSummary(slug: string, description: string, updatedAt = EARLIER): DocumentSummary {
  return { slug, title: slug, description, updatedAt }
}

function buildCollection(description: string, updatedAt = EARLIER): DocumentSummary {
  return buildSummary('reddit-apendice-coleta', description, updatedAt)
}

function buildReport(updatedAt = EARLIER): DocumentSummary {
  return buildSummary('reddit-relatorio', 'O que o Reddit mostra', updatedAt)
}

describe('buildRedditResearchStatus', () => {
  it.each([
    ['there is no document', []],
    ['there is only a document of another subject', [buildSummary('guia-de-marca', 'Guia de marca')]],
    ['there is only a second collection document', [buildSummary('reddit-apendice-coleta-2', COMPLETE)]],
  ])('asks for the collection when %s', (_case, documents) => {
    expect(buildRedditResearchStatus(documents)).toEqual({
      collection: null,
      collectionState: 'not-done',
      analysisState: 'blocked',
      nextStep: 'collection',
    })
  })

  it.each([
    [COMPLETE, 'done'],
    [PARTIAL, 'partial'],
    ['Conversas guardadas', 'partial'],
  ])('asks for the analysis of the collection described as "%s"', (description, collectionState) => {
    const collection = buildCollection(description)

    expect(buildRedditResearchStatus([collection])).toEqual({
      collection,
      collectionState,
      analysisState: 'not-done',
      nextStep: 'analysis',
    })
  })

  it.each([
    [COMPLETE, 'done'],
    [PARTIAL, 'partial'],
  ])('marks the analysis as outdated when the collection "%s" is newer than the report', (description, collectionState) => {
    const collection = buildCollection(description, LATER)

    expect(buildRedditResearchStatus([collection, buildReport(EARLIER)])).toEqual({
      collection,
      collectionState,
      analysisState: 'outdated',
      nextStep: 'analysis',
    })
  })

  it.each([
    ['older than', COMPLETE, 'done', LATER],
    ['older than', PARTIAL, 'partial', LATER],
    ['as old as', COMPLETE, 'done', EARLIER],
    ['as old as', PARTIAL, 'partial', EARLIER],
  ])('has no next step when the collection is %s the report: %s', (_age, description, collectionState, reportDate) => {
    const collection = buildCollection(description, EARLIER)

    expect(buildRedditResearchStatus([buildReport(reportDate), collection])).toEqual({
      collection,
      collectionState,
      analysisState: 'done',
      nextStep: null,
    })
  })

  it('counts both steps as done when the report has no registered collection', () => {
    expect(buildRedditResearchStatus([buildReport()])).toEqual({
      collection: null,
      collectionState: 'done',
      analysisState: 'done',
      nextStep: null,
    })
  })
})
