import { describe, expect, it } from 'vitest'
import type { DocumentSummary } from '@/api/models/document'
import { ADS_COLLECTION_RATIONALE_PREFIX } from '@/layout/utils/ads-research-documents'
import { buildAdsResearchStatus } from '@/pages/channel/ads/utils/build-ads-research-status'

const EARLIER = '2026-03-01T12:00:00.000Z'
const LATER = '2026-03-02T12:00:00.000Z'
const LATEST = '2026-03-03T12:00:00.000Z'
const COMPLETE = 'Coleta completa de Anúncios: 12 anúncios'
const PARTIAL = 'Coleta parcial de Anúncios: 3 anúncios'

function buildSummary(slug: string, description: string, updatedAt = EARLIER): DocumentSummary {
  return { slug, title: slug, description, updatedAt }
}

function buildCollection(description: string, updatedAt = EARLIER): DocumentSummary {
  return buildSummary('anuncios-coleta', description, updatedAt)
}

function buildLinkedAnalysis(collectedAt = EARLIER) {
  return { collectedAt, rationale: `${ADS_COLLECTION_RATIONALE_PREFIX} dois concorrentes anunciam.` }
}

function buildUnlinkedAnalysis(collectedAt = EARLIER) {
  return { collectedAt, rationale: 'A biblioteca de exemplo recusou a leitura e nenhum anúncio foi visto.' }
}

describe('buildAdsResearchStatus', () => {
  it.each([
    ['there is no document', []],
    ['there is only a document of another subject', [buildSummary('anuncios-de-natal', 'Anúncios de Natal')]],
    ['there is only a second collection document', [buildSummary('anuncios-coleta-2', COMPLETE)]],
  ])('asks for the collection when %s and there is no analysis', (_case, documents) => {
    expect(buildAdsResearchStatus({ documents, analysis: null })).toEqual({
      collection: null,
      collectionState: 'not-done',
      analysisState: 'blocked',
      isAnalysisLinked: false,
      nextStep: 'collection',
    })
  })

  it('reports nothing done for an analysis that saw no ad and has no recorded collection', () => {
    const analysis = buildUnlinkedAnalysis('2026-03-19T12:00:00.000Z')

    expect(buildAdsResearchStatus({ documents: [], analysis })).toEqual({
      collection: null,
      collectionState: 'not-done',
      analysisState: 'blocked',
      isAnalysisLinked: false,
      nextStep: 'collection',
    })
  })

  it.each([
    ['there is no document', []],
    ['there is only a second collection document', [buildSummary('anuncios-coleta-2', COMPLETE)]],
  ])('does not take a linked rationale as proof of the collection when %s', (_case, documents) => {
    expect(buildAdsResearchStatus({ documents, analysis: buildLinkedAnalysis(LATER) })).toMatchObject({
      collection: null,
      collectionState: 'not-done',
      analysisState: 'blocked',
      nextStep: 'collection',
    })
  })

  it.each([
    [COMPLETE, 'done'],
    [PARTIAL, 'partial'],
    ['Anúncios guardados', 'partial'],
  ])('asks for the analysis of the collection described as "%s"', (description, collectionState) => {
    const collection = buildCollection(description)

    expect(buildAdsResearchStatus({ documents: [collection], analysis: null })).toEqual({
      collection,
      collectionState,
      analysisState: 'not-done',
      isAnalysisLinked: false,
      nextStep: 'analysis',
    })
  })

  it.each([
    [COMPLETE, 'done', 'does not start with the fixed sentence', buildUnlinkedAnalysis(LATER)],
    [PARTIAL, 'partial', 'does not start with the fixed sentence', buildUnlinkedAnalysis(LATER)],
    [
      COMPLETE,
      'done',
      'has the fixed sentence only in the middle',
      { collectedAt: LATER, rationale: `Resumo. ${ADS_COLLECTION_RATIONALE_PREFIX} dois concorrentes anunciam.` },
    ],
  ])('asks for the analysis when "%s" reads %s and the rationale %s', (description, collectionState, _case, analysis) => {
    const collection = buildCollection(description)

    expect(buildAdsResearchStatus({ documents: [collection], analysis })).toEqual({
      collection,
      collectionState,
      analysisState: 'not-done',
      isAnalysisLinked: false,
      nextStep: 'analysis',
    })
  })

  it.each([
    [COMPLETE, 'done'],
    [PARTIAL, 'partial'],
  ])('marks the analysis as outdated when the collection "%s" is newer than it', (description, collectionState) => {
    const collection = buildCollection(description, LATER)

    expect(buildAdsResearchStatus({ documents: [collection], analysis: buildLinkedAnalysis(EARLIER) })).toEqual({
      collection,
      collectionState,
      analysisState: 'outdated',
      isAnalysisLinked: true,
      nextStep: 'analysis',
    })
  })

  it.each([
    [COMPLETE, 'done', 'newer than', LATER],
    [PARTIAL, 'partial', 'newer than', LATER],
    [COMPLETE, 'done', 'as old as', EARLIER],
    [PARTIAL, 'partial', 'as old as', EARLIER],
  ])(
    'has no next step when the analysis of "%s" (%s) is %s the collection',
    (description, collectionState, _age, collectedAt) => {
      const collection = buildCollection(description, EARLIER)

      expect(buildAdsResearchStatus({ documents: [collection], analysis: buildLinkedAnalysis(collectedAt) })).toEqual({
        collection,
        collectionState,
        analysisState: 'done',
        isAnalysisLinked: true,
        nextStep: null,
      })
    },
  )

  it('takes the analysis step back when a newer unlinked analysis replaces the linked one', () => {
    const documents = [buildCollection(COMPLETE)]

    expect(buildAdsResearchStatus({ documents, analysis: buildLinkedAnalysis(LATER) })).toMatchObject({
      analysisState: 'done',
      isAnalysisLinked: true,
      nextStep: null,
    })
    expect(buildAdsResearchStatus({ documents, analysis: buildUnlinkedAnalysis(LATEST) })).toMatchObject({
      analysisState: 'not-done',
      isAnalysisLinked: false,
      nextStep: 'analysis',
    })
  })

  it('ignores the documents of other subjects', () => {
    const collection = buildCollection(PARTIAL)
    const analysis = buildLinkedAnalysis(LATER)
    const other = buildSummary('guia-de-marca', COMPLETE, LATEST)

    expect(buildAdsResearchStatus({ documents: [other, collection], analysis })).toEqual(
      buildAdsResearchStatus({ documents: [collection], analysis }),
    )
  })
})
