import type { AnalysisField, ResearchBlock } from '@/pages/reddit/utils/research-blocks'
import { startsBlock } from '@/pages/reddit/utils/starts-block'

const FIELD_PATTERN = /^\*\*([^*]+?):\*\*\s*(.*)/

export type ParsedAnalysis = {
  block: ResearchBlock
  nextLineIndex: number
}

type OpenField = {
  label: string
  lines: string[]
  items: string[]
}

function closeField(field: OpenField): AnalysisField {
  return { label: field.label, text: field.lines.join(' '), items: field.items }
}

export function parseResearchAnalysis(lines: string[], titleLineIndex: number): ParsedAnalysis {
  const title = lines[titleLineIndex].trim().slice(4).trim()
  const fields: OpenField[] = []
  let lineIndex = titleLineIndex + 1
  let isAfterBlankLine = false

  for (; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex].trim()
    const match = FIELD_PATTERN.exec(line)
    const field = fields.at(-1)

    if (!line) {
      isAfterBlankLine = true
      continue
    }

    if (match) {
      fields.push({ label: match[1], lines: match[2] ? [match[2]] : [], items: [] })
    } else if (field && line.startsWith('- ')) {
      field.items.push(line.slice(2))
    } else if (field && !isAfterBlankLine && !startsBlock(line)) {
      if (field.items.length > 0) field.items[field.items.length - 1] += ` ${line}`
      else field.lines.push(line)
      continue
    } else {
      break
    }

    isAfterBlankLine = false
  }

  const block: ResearchBlock =
    fields.length > 0
      ? { kind: 'analysis', title, fields: fields.map(closeField) }
      : { kind: 'paragraph', text: title }

  return { block, nextLineIndex: lineIndex }
}
