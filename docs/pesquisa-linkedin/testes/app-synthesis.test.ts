import { describe, expect, it } from 'vitest'

import type { JsonRecord } from './check-utils'
import { checkAppSynthesis } from './app-synthesis'
import { readExample } from './example-files'

function loadSynthesis(): JsonRecord {
  return structuredClone(readExample('sintese-app-exemplo.json'))
}

function findingsOf(synthesis: JsonRecord): JsonRecord[] {
  return synthesis.findings as JsonRecord[]
}

function fieldsOf(synthesis: JsonRecord): string[] {
  return checkAppSynthesis(synthesis).issues.map((issue) => issue.field)
}

describe('app synthesis checker', () => {
  it('T11 accepts the example synthesis with 10 findings from grok-bot', () => {
    const synthesis = loadSynthesis()

    expect(checkAppSynthesis(synthesis)).toEqual({ ok: true, issues: [] })
    expect(findingsOf(synthesis)).toHaveLength(10)
  })

  it('T11 rejects 31 findings and accepts 30', () => {
    const synthesis = loadSynthesis()
    const finding = findingsOf(synthesis)[0]
    synthesis.findings = Array.from({ length: 30 }, () => structuredClone(finding))
    expect(checkAppSynthesis(synthesis).ok).toBe(true)

    synthesis.findings = Array.from({ length: 31 }, () => structuredClone(finding))
    expect(fieldsOf(synthesis)).toContain('findings')
  })

  it.each([
    ['findings[0].statement', (synthesis: JsonRecord) => (findingsOf(synthesis)[0].statement = 'x'.repeat(301))],
    ['findings[0].excerpt', (synthesis: JsonRecord) => (findingsOf(synthesis)[0].excerpt = 'x'.repeat(501))],
    ['findings[0].tool', (synthesis: JsonRecord) => (findingsOf(synthesis)[0].tool = 'x'.repeat(101))],
    ['findings[0].competitor', (synthesis: JsonRecord) => (findingsOf(synthesis)[0].competitor = 'x'.repeat(121))],
    ['rationale', (synthesis: JsonRecord) => (synthesis.rationale = 'x'.repeat(1001))],
    ['bestContent.type', (synthesis: JsonRecord) => ((synthesis.bestContent as JsonRecord).type = 'x'.repeat(201))],
    [
      'bestContent.evidence',
      (synthesis: JsonRecord) => ((synthesis.bestContent as JsonRecord).evidence = 'x'.repeat(501)),
    ],
    ['score', (synthesis: JsonRecord) => (synthesis.score = 11)],
    ['score', (synthesis: JsonRecord) => (synthesis.score = -1)],
    ['score', (synthesis: JsonRecord) => (synthesis.score = 6.5)],
  ])('T11 rejects a value over the limit in %s', (field, change) => {
    const synthesis = loadSynthesis()
    change(synthesis)

    expect(fieldsOf(synthesis)).toContain(field)
  })

  it('T11 rejects a fact without url or excerpt and accepts a hypothesis without them', () => {
    const synthesis = loadSynthesis()
    const [first] = findingsOf(synthesis)
    first.url = null

    expect(fieldsOf(synthesis)).toContain('findings[0].kind')

    first.kind = 'hypothesis'
    first.excerpt = null
    expect(checkAppSynthesis(synthesis).ok).toBe(true)
  })

  it('T11 rejects a tool other than grok-bot', () => {
    const synthesis = loadSynthesis()
    findingsOf(synthesis)[1].tool = 'claude-code'

    expect(fieldsOf(synthesis)).toContain('findings[1].tool')
  })
})
