import type { Document } from '@/api/models/document'
import { buildCoverage } from '@/pages/reddit/utils/build-coverage'
import { buildPartView } from '@/pages/reddit/utils/build-part-view'
import { parseInlineText } from '@/pages/reddit/utils/parse-inline-text'
import { parseResearchPart } from '@/pages/reddit/utils/parse-research-part'
import { findPartNumber, type ResearchIndex } from '@/pages/reddit/utils/reddit-research-documents'
import type { Coverage, PartView, RichText } from '@/pages/reddit/utils/research-view'
import { toPlainText } from '@/pages/reddit/utils/to-plain-text'

const SYNTHESIS_ID = 'sintese'
const SYNTHESIS_NAME = 'Síntese'
const COVERAGE_ITEM = { id: 'cobertura', name: 'Cobertura' }
const APPENDICES_ITEM = { id: 'apendices', name: 'Apêndices' }
const SHORT_PART_NAMES: Record<string, string> = {
  '01': 'Público',
  '02': 'Escolha e troca',
  '03': 'Concorrentes',
  '04': 'Temas e formatos',
  '05': 'Comunidades',
  '06': 'Anúncios',
  '07': 'Criadores',
  '08': 'Tendências e Brasil',
}

export type ResearchSection = {
  id: string
  slug: string
  number: string | null
  view: PartView
}

export type ResearchNavItem = {
  id: string
  name: string
}

export type ResearchPage = {
  title: RichText
  sections: ResearchSection[]
  coverage: Coverage
  navItems: ResearchNavItem[]
  partsCount: number
  analysesCount: number
}

export function buildResearchPage(documents: Document[], index: ResearchIndex): ResearchPage {
  const sources = documents.map((item) => {
    const number = findPartNumber(item.slug)
    const part = parseResearchPart(item.body)
    const id = number === null ? SYNTHESIS_ID : `p${number}`
    const name =
      number === null
        ? SYNTHESIS_NAME
        : (SHORT_PART_NAMES[number] ?? toPlainText(parseInlineText(part.title, index.knownSlugs)))

    return { id, name, part, number, slug: item.slug }
  })
  const sections = sources.map((source) => ({
    id: source.id,
    slug: source.slug,
    number: source.number,
    view: buildPartView(source.part, { isSynthesis: source.number === null, knownSlugs: index.knownSlugs }),
  }))
  const parts = sections.filter((section) => section.number !== null)

  return {
    title: sections[0]!.view.title,
    sections,
    coverage: buildCoverage(sources, index.knownSlugs),
    navItems: [
      ...sources.map((source) => ({ id: source.id, name: source.name })),
      COVERAGE_ITEM,
      ...(index.appendices.length > 0 ? [APPENDICES_ITEM] : []),
    ],
    partsCount: parts.length,
    analysesCount: parts.reduce((total, section) => total + section.view.analysisCount, 0),
  }
}
