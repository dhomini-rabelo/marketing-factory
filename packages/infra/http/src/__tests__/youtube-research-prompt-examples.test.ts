import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { SETTINGS_FILE, readProjectSettings } from '../../scripts/youtube-research/project-settings'

const PROMPTS_DIRECTORY = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'pesquisa-youtube')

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
