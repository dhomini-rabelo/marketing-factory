import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import type { ChapterId } from '@domain/competitor-analysis'
import { youtubeResearchChapterSchemas } from '@infra/http/routes/youtube-research/youtube-research-chapters-schemas'
import { SETTINGS_FILE, readProjectSettings } from '../../scripts/youtube-research/project-settings'

const PROMPTS_DIRECTORY = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'pesquisa-youtube')
const DATE_TO_FILL = /AAAA-MM-DD/g
const ANY_DATE = '2026-12-20'
const CHAPTERS_IN_ORDER: ChapterId[] = ['competitors', 'channel', 'content', 'creators', 'opportunities', 'summary']

function readExamples(fileName: string): string[] {
  const prompt = readFileSync(join(PROMPTS_DIRECTORY, fileName), 'utf8')

  return [...prompt.matchAll(/^```json\n([\s\S]*?)\n```$/gm)].map((block) => block[1])
}

describe('JSON example of prompt-coleta.md', () => {
  const directory = mkdtempSync(join(tmpdir(), 'youtube-prompt-'))
  const examples = readExamples('prompt-coleta.md')

  afterAll(() => rmSync(directory, { recursive: true }))

  it('is one settings file that the research loader accepts', () => {
    expect(examples).toHaveLength(1)
    writeFileSync(join(directory, SETTINGS_FILE), examples[0])

    expect(readProjectSettings(directory).competitors.map(({ name, channel }) => ({ name, channel }))).toEqual([
      { name: 'Roda Livre', channel: '@rodalivre' },
      { name: 'Pedal Bom', channel: null },
    ])
  })
})

describe('JSON examples of prompt-analise.md', () => {
  const examples = readExamples('prompt-analise.md').map((example) => JSON.parse(example.replace(DATE_TO_FILL, ANY_DATE)))

  it('has one example for each chapter of the research', () => {
    expect(examples).toHaveLength(CHAPTERS_IN_ORDER.length)
    expect([...CHAPTERS_IN_ORDER].sort()).toEqual(Object.keys(youtubeResearchChapterSchemas).sort())
  })

  it.each(CHAPTERS_IN_ORDER.map((chapterId, index) => [chapterId, index] as const))(
    'has a %s chapter that the route accepts, with every list filled',
    (chapterId, index) => {
      const result = youtubeResearchChapterSchemas[chapterId].safeParse(examples[index])
      const lists = Object.values(examples[index]).filter(Array.isArray)

      expect(result.error?.issues ?? []).toEqual([])
      expect(lists.every((list) => list.length > 0)).toBe(true)
    },
  )

  it('copies the evidence of the summary from its chapter, changing only chapterId', () => {
    const summary = youtubeResearchChapterSchemas.summary.parse(examples[CHAPTERS_IN_ORDER.indexOf('summary')])

    for (const { chapterId, ...evidence } of summary.conclusions.flatMap((conclusion) => conclusion.evidences)) {
      expect(JSON.stringify(examples[CHAPTERS_IN_ORDER.indexOf(chapterId as ChapterId)])).toContain(JSON.stringify(evidence))
    }
  })
})
