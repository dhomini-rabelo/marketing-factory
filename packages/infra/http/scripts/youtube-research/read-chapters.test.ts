import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { makeYoutubeResearchChapters } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research-chapters'
import { CHAPTER_IDS, readChapters } from './read-chapters'

const chapters = makeYoutubeResearchChapters()

describe('readChapters', () => {
  let directory: string

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-chapters-'))
    CHAPTER_IDS.forEach((id) => write(`${id}.json`, chapters[id]))
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function write(file: string, content: unknown) {
    writeFileSync(join(directory, file), typeof content === 'string' ? content : JSON.stringify(content))
  }

  it('gathers the eight files', () => {
    expect(readChapters(directory)).toEqual(chapters)
  })

  it('gives nothing while a file is missing', () => {
    rmSync(join(directory, 'summary.json'))

    expect(readChapters(directory)).toBeUndefined()
  })

  it('gives nothing when the folder does not exist', () => {
    expect(readChapters(join(directory, 'nowhere'))).toBeUndefined()
  })

  it('names the file and the field of an invalid value', () => {
    write('market.json', { ...chapters.market, usage: [{ ...chapters.market.usage[0], certainty: 'sure' }] })

    expect(() => readChapters(directory)).toThrow('market.json, campo usage.0.certainty')
  })

  it('refuses a written file even while others are missing', () => {
    rmSync(join(directory, 'summary.json'))
    write('channel.json', { opening: chapters.channel.opening })

    expect(() => readChapters(directory)).toThrow('channel.json, campo influence')
  })

  it('names the file that is not JSON', () => {
    write('content.json', '{')

    expect(() => readChapters(directory)).toThrow('content.json: JSON malformado')
  })
})
