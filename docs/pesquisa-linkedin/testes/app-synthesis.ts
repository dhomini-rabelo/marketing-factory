import {
  type CheckResult,
  type Issue,
  checkArray,
  checkEnum,
  checkInteger,
  checkRecord,
  checkString,
  checkUrl,
  toResult,
} from './check-utils'
import { READING_KINDS, SYNTHESIS_LIMITS } from './limits'

const ASPECTS = ['format', 'topic', 'frequency', 'performance', 'cta'] as const

function checkBestContent(value: unknown, issues: Issue[]): void {
  const bestContent = checkRecord(value, 'bestContent', issues)
  if (!bestContent) return
  checkString(bestContent.type, 'bestContent.type', issues, { max: SYNTHESIS_LIMITS.bestContentTypeMax })
  checkString(bestContent.evidence, 'bestContent.evidence', issues, { max: SYNTHESIS_LIMITS.bestContentEvidenceMax })
  checkEnum(bestContent.basis, 'bestContent.basis', issues, READING_KINDS)
}

function checkFinding(value: unknown, field: string, issues: Issue[]): void {
  const finding = checkRecord(value, field, issues)
  if (!finding) return
  checkString(finding.competitor, `${field}.competitor`, issues, { max: SYNTHESIS_LIMITS.competitorMax })
  checkEnum(finding.aspect, `${field}.aspect`, issues, ASPECTS)
  checkEnum(finding.kind, `${field}.kind`, issues, READING_KINDS)
  checkString(finding.statement, `${field}.statement`, issues, { max: SYNTHESIS_LIMITS.statementMax })
  checkUrl(finding.url, `${field}.url`, issues, { max: SYNTHESIS_LIMITS.excerptMax, nullable: true })
  if (finding.excerpt !== null) {
    checkString(finding.excerpt, `${field}.excerpt`, issues, { max: SYNTHESIS_LIMITS.excerptMax })
  }
  checkString(finding.tool, `${field}.tool`, issues, { max: SYNTHESIS_LIMITS.toolMax })
  if (finding.tool !== SYNTHESIS_LIMITS.tool) {
    issues.push({ field: `${field}.tool`, message: `must be ${SYNTHESIS_LIMITS.tool}` })
  }
  if (finding.kind === 'fact' && (finding.url === null || finding.excerpt === null)) {
    issues.push({ field: `${field}.kind`, message: 'a fact needs url and excerpt' })
  }
}

export function checkAppSynthesis(input: unknown): CheckResult {
  const issues: Issue[] = []
  const synthesis = checkRecord(input, '$', issues)
  if (!synthesis) return toResult(issues)
  checkInteger(synthesis.score, 'score', issues, {
    min: SYNTHESIS_LIMITS.scoreMin,
    max: SYNTHESIS_LIMITS.scoreMax,
  })
  checkString(synthesis.rationale, 'rationale', issues, { max: SYNTHESIS_LIMITS.rationaleMax })
  checkBestContent(synthesis.bestContent, issues)
  const findings = checkArray(synthesis.findings, 'findings', issues, SYNTHESIS_LIMITS.findingsMax)
  findings?.forEach((finding, position) => checkFinding(finding, `findings[${position}]`, issues))
  return toResult(issues)
}
