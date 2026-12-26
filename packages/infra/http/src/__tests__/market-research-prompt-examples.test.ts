import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { MarketChapterId } from '@domain/competitor-analysis'
import { marketResearchChapterBodySchema } from '@infra/http/routes/market-research/market-research-schemas'

const PROMPTS_DIRECTORY = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'pesquisa-mercado')
const DATE_TO_FILL = /AAAA-MM-DD/g
const ANY_DATE = '2026-12-20'

function readExamples(fileName: string): unknown[] {
  const prompt = readFileSync(join(PROMPTS_DIRECTORY, fileName), 'utf8')
  const blocks = [...prompt.matchAll(/^```json\n([\s\S]*?)\n```$/gm)]

  return blocks.map((block) => JSON.parse(block[1].replace(DATE_TO_FILL, ANY_DATE)))
}

describe.each<[string, MarketChapterId[]]>([
  ['prompt-pesquisa.md', ['market', 'customers', 'competitors']],
  ['prompt-resumo.md', ['summary']],
])('JSON examples of %s', (fileName, chapterIds) => {
  const examples = readExamples(fileName)

  it('has one example for each chapter it saves', () => {
    expect(examples).toHaveLength(chapterIds.length)
  })

  it.each(chapterIds.map((chapterId, index) => [chapterId, index] as const))(
    'has a %s body that the route accepts',
    (chapterId, index) => {
      const result = marketResearchChapterBodySchema(chapterId).safeParse(examples[index])

      expect(result.error?.issues ?? []).toEqual([])
    },
  )
})
