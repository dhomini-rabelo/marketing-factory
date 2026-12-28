import { describe, expect, it } from 'vitest'
import { buildResearchPage } from '@/pages/reddit/utils/build-research-page'
import { indexResearchDocuments } from '@/pages/reddit/utils/reddit-research-documents'
import { REDDIT_RESEARCH_PROMPT_TEMPLATES } from '@/pages/reddit/utils/reddit-research-prompt-templates'
import { FIELD_LABELS, TALLY_COLUMNS } from '@/pages/reddit/utils/research-contract'
import type { RichText, Segment } from '@/pages/reddit/utils/research-view'
import { readPromptExamples } from './utils/read-prompt-examples'

const REPORT_SLUG = 'reddit-relatorio'
const PART_SLUG = /^reddit-0\d-/
const DOCUMENT_LINK = /\]\([a-z0-9-]+\.md\)/g
const PROFILE_MARKER = /^<!-- bloco: ficha \| visiveis: (\d+) -->$/gm
const MAXIMUM_LINKS_PER_FINDING = 2

const collectionExamples = readPromptExamples(REDDIT_RESEARCH_PROMPT_TEMPLATES.collection)
const analysisExamples = readPromptExamples(REDDIT_RESEARCH_PROMPT_TEMPLATES.analysis)
const researchDocuments = [
  ...analysisExamples.filter((item) => item.slug === REPORT_SLUG),
  ...analysisExamples.filter((item) => PART_SLUG.test(item.slug)),
]
const index = indexResearchDocuments([...collectionExamples, ...analysisExamples])!
const page = buildResearchPage(researchDocuments, index)

const segments: Segment[] = page.sections.flatMap((section) =>
  section.view.groups.flatMap((group) => (group.kind === 'content' ? group.segments : [])),
)
const tallies = segments.flatMap((segment) => {
  if (segment.kind === 'tally') return [segment.tally]

  return segment.kind === 'pair' ? segment.tallies : []
})
const profileTables = segments.flatMap((segment) =>
  segment.kind === 'table' && segment.table.visibleColumns !== null ? [segment.table] : [],
)
const analyses = segments.flatMap((segment) => (segment.kind === 'analyses' ? segment.cards : []))
const findings = segments.flatMap((segment) => (segment.kind === 'synthesis-findings' ? segment.findings : []))

function findDocumentLinks(value: unknown): string[] {
  if (value === null || typeof value !== 'object') return []

  const node = value as { kind?: unknown; slug?: unknown }
  if (node.kind === 'document' && typeof node.slug === 'string') return [node.slug]

  return Object.values(value).flatMap(findDocumentLinks)
}

function countDocumentLinks(text: RichText): number {
  return findDocumentLinks(text).length
}

describe('examples of the Reddit prompts, read by the screen reader', () => {
  it('has the collection document and the report with its eight parts', () => {
    expect(collectionExamples.map((item) => item.slug)).toEqual(['reddit-apendice-coleta'])
    expect(researchDocuments).toHaveLength(9)
    expect(page.partsCount).toBe(8)
  })

  it('reads every tally, with its side and its rows', () => {
    const markers = researchDocuments.flatMap((item) => [...item.body.matchAll(/<!-- bloco: contagem /g)])

    expect(tallies).toHaveLength(markers.length)
    expect(new Set(tallies.map((tally) => tally.side))).toEqual(new Set(['brasil', 'exterior', 'unico']))
    for (const tally of tallies) {
      const rows = [tally.rows, tally.hiddenRows, tally.apartRows, tally.gaps]

      expect(rows.flat().length).toBeGreaterThan(0)
    }
  })

  it('folds the profile table after the number of columns its marker gives', () => {
    const visibleByMarker = researchDocuments.flatMap((item) =>
      [...item.body.matchAll(PROFILE_MARKER)].map((match) => Number(match[1])),
    )

    expect(visibleByMarker.length).toBeGreaterThan(0)
    expect(profileTables.map((table) => table.visibleColumns)).toEqual(visibleByMarker)
    for (const table of profileTables) {
      expect(table.visibleColumns).toBeLessThan(table.head.length)
    }
  })

  it('reads every pattern with its size, confidence and reasoning, and uses every field', () => {
    expect(analyses.length).toBeGreaterThan(0)
    for (const card of analyses) {
      expect(card.size).not.toBeNull()
      expect(card.confidence?.level).toEqual(expect.any(String))
    }

    const synthesisCards = page.sections[0]!.view.groups.flatMap((group) =>
      group.kind === 'content'
        ? group.segments.flatMap((segment) => (segment.kind === 'analyses' ? segment.cards : []))
        : [],
    )

    expect(synthesisCards.length).toBeGreaterThan(0)
    for (const card of synthesisCards) {
      expect(card.reasoning).not.toBeNull()
    }

    expect(analyses.length).toBeGreaterThan(synthesisCards.length)

    const { evidence, reasoning, exception, meaning } = FIELD_LABELS

    for (const card of analyses) {
      const expected = synthesisCards.includes(card)
        ? [meaning, evidence, exception]
        : [evidence, reasoning, exception, meaning]

      expect(card.details.map((detail) => detail.label)).toEqual(expected)
    }
  })

  it('reads every report finding with its confidence and at most two links', () => {
    expect(findings.length).toBeGreaterThan(0)
    for (const finding of findings) {
      expect(finding.confidence).not.toBeNull()

      const links = countDocumentLinks(finding.confidence!.sources)

      expect(links).toBeGreaterThan(0)
      expect(links).toBeLessThanOrEqual(MAXIMUM_LINKS_PER_FINDING)
    }
  })

  it('reads the warning, the gaps and the open questions', () => {
    const openQuestions = page.sections.flatMap((section) =>
      section.view.groups.flatMap((group) => (group.kind === 'open-questions' ? [group.count] : [])),
    )

    expect(segments.some((segment) => segment.kind === 'warning')).toBe(true)
    expect(page.coverage.missing.length).toBeGreaterThan(0)
    expect(page.coverage.total).toBeGreaterThan(0)
    expect(openQuestions.length).toBeGreaterThan(0)
  })

  it('turns every link between documents into a link of the screen', () => {
    const written = researchDocuments.flatMap((item) => [...item.body.matchAll(DOCUMENT_LINK)])

    expect(written.length).toBeGreaterThan(0)
    expect(findDocumentLinks(page.sections)).toHaveLength(written.length)
  })

  it('tells the tally columns and the pattern fields the reader expects', () => {
    const { analysis } = REDDIT_RESEARCH_PROMPT_TEMPLATES

    expect(analysis).toContain(`| ${TALLY_COLUMNS.join(' | ')} |`)
    for (const label of Object.values(FIELD_LABELS)) {
      expect(analysis).toContain(`\`**${label}:**\``)
    }
  })
})
