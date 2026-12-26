import type { ResearchBlock } from '@/pages/reddit/utils/research-blocks'
import { FIELD_LABELS } from '@/pages/reddit/utils/research-contract'
import type { AnalysisCard, ConfidenceLevel, InlineReader } from '@/pages/reddit/utils/research-view'

const CONFIDENCE_PATTERN = /^(forte|média|fraca)(?![\p{L}])[\s,.:;]*(.*)/iu
const SYNTHESIS_DETAILS = [FIELD_LABELS.meaning, FIELD_LABELS.evidence, FIELD_LABELS.exception]
const PART_DETAILS = [FIELD_LABELS.evidence, FIELD_LABELS.reasoning, FIELD_LABELS.exception, FIELD_LABELS.meaning]
const KNOWN_LABELS = Object.values(FIELD_LABELS)

type AnalysisBlock = Extract<ResearchBlock, { kind: 'analysis' }>

type AnalysisCardPayload = {
  block: AnalysisBlock
  number: number
  isSynthesis: boolean
  inline: InlineReader
}

function findField(block: AnalysisBlock, label: string) {
  const matches = block.fields.filter((field) => field.label === label)
  if (matches.length === 0) return null

  return {
    text: matches
      .map((field) => field.text)
      .filter(Boolean)
      .join(' '),
    items: matches.flatMap((field) => field.items),
  }
}

function joinField(block: AnalysisBlock, label: string): string | null {
  const field = findField(block, label)

  return field ? [field.text, ...field.items].filter(Boolean).join(' ') : null
}

function buildConfidence(block: AnalysisBlock, inline: InlineReader): AnalysisCard['confidence'] {
  const joined = joinField(block, FIELD_LABELS.confidence)
  if (joined === null) return null

  const match = CONFIDENCE_PATTERN.exec(joined)
  if (!match) return { level: null, reason: inline(joined) }

  return { level: match[1].toLowerCase() as ConfidenceLevel, reason: inline(match[2]) }
}

export function buildAnalysisCard(payload: AnalysisCardPayload): AnalysisCard {
  const { block, inline } = payload
  const unknownLabels = new Set(block.fields.map((field) => field.label).filter((label) => !KNOWN_LABELS.includes(label)))
  const labels = [...(payload.isSynthesis ? SYNTHESIS_DETAILS : PART_DETAILS), ...unknownLabels]
  const reasoning = payload.isSynthesis ? joinField(block, FIELD_LABELS.reasoning) : null
  const size = joinField(block, FIELD_LABELS.size)

  return {
    number: payload.number,
    title: inline(block.title),
    reasoning: reasoning === null ? null : inline(reasoning),
    size: size === null ? null : inline(size),
    confidence: buildConfidence(block, inline),
    details: labels.flatMap((label) => {
      const field = findField(block, label)
      if (!field) return []

      return [
        {
          label,
          text: inline(field.text),
          items: field.items.map(inline),
          isHypothesis: label === FIELD_LABELS.reasoning,
        },
      ]
    }),
  }
}
