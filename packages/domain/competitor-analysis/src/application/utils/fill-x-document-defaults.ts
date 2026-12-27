import type { XSignal } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCategoryDocument,
  XConclusion,
  XCreatorsDocument,
  XGap,
  XRoundDocumentData,
  XRoundDocumentKind,
  XSynthesisDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

type WithoutFields<Item, Keys extends keyof Item> = Omit<Item, Keys> & Partial<Pick<Item, Keys>>

type SavedSignal = WithoutFields<XSignal, 'itemUrl'>

type SavedCreators = Omit<XCreatorsDocument, 'signals'> & { signals: SavedSignal[] }

type SavedCategory = Omit<
  WithoutFields<XCategoryDocument, 'posts' | 'terms'>,
  'signals'
> & { signals: SavedSignal[] }

type SavedSynthesis = Omit<
  WithoutFields<XSynthesisDocument, 'publicQuotes' | 'saturated'>,
  'conclusions' | 'gaps'
> & {
  conclusions: WithoutFields<XConclusion, 'chapter' | 'certainty' | 'certaintyReason'>[]
  gaps: WithoutFields<XGap, 'couldBeWrong'>[]
}

export function readSavedXDocument(
  kind: XRoundDocumentKind,
  saved: unknown,
): XRoundDocumentData[XRoundDocumentKind] {
  switch (kind) {
    case XRoundDocumentKind.CREATORS:
      return fillCreators(saved as SavedCreators)
    case XRoundDocumentKind.CATEGORY:
      return fillCategory(saved as SavedCategory)
    case XRoundDocumentKind.SYNTHESIS:
      return fillSynthesis(saved as SavedSynthesis)
  }
}

function fillCreators(document: SavedCreators): XCreatorsDocument {
  return { ...document, signals: document.signals.map(fillSignal) }
}

function fillCategory(document: SavedCategory): XCategoryDocument {
  return {
    ...document,
    signals: document.signals.map(fillSignal),
    posts: document.posts ?? null,
    terms: document.terms ?? null,
  }
}

function fillSynthesis(document: SavedSynthesis): XSynthesisDocument {
  return {
    ...document,
    conclusions: document.conclusions.map((conclusion) => ({
      ...conclusion,
      chapter: conclusion.chapter ?? null,
      certainty: conclusion.certainty ?? null,
      certaintyReason: conclusion.certaintyReason ?? null,
    })),
    publicQuotes: document.publicQuotes ?? null,
    gaps: document.gaps.map((gap) => ({ ...gap, couldBeWrong: gap.couldBeWrong ?? null })),
    saturated: document.saturated ?? null,
  }
}

function fillSignal(signal: SavedSignal): XSignal {
  return { ...signal, itemUrl: signal.itemUrl ?? null }
}
