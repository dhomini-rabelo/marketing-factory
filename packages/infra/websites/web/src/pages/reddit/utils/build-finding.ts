import type { ConfidenceLevel, Finding, InlineReader } from '@/pages/reddit/utils/research-view'

const TITLED_PATTERN = /^\*\*(.+?)\*\*\s*(.*)/
const CONFIDENCE_TAIL_PATTERN =
  /^(.*?)\s*Confiança (forte|média|fraca)(?![\p{L}])[.;,:]?\s*((?:(?!\]\(0\d-).)*?)\s*(\[[^[\]]+\]\(0\d-[^)]+\)[^()]*(?:\(0\d-[^)]+\))?)$/u

type FindingPayload = {
  item: string
  number: number
  isSynthesis: boolean
  inline: InlineReader
}

export function buildFinding(payload: FindingPayload): Finding {
  const { inline } = payload
  const titled = TITLED_PATTERN.exec(payload.item)
  const title = titled ? titled[1] : payload.item
  const rest = titled ? titled[2] : ''
  const tail = payload.isSynthesis ? CONFIDENCE_TAIL_PATTERN.exec(rest) : null

  if (!tail) return { number: payload.number, title: inline(title), body: inline(rest), confidence: null }

  const [, body, level, note, sources] = tail

  return {
    number: payload.number,
    title: inline(title),
    body: inline(body),
    confidence: { level: level as ConfidenceLevel, note: inline(note), sources: inline(sources) },
  }
}
