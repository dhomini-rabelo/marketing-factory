import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readTopicReadings } from './read-topic-readings'

describe('readTopicReadings', () => {
  let directory: string

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-readings-'))
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function writeReadings(content: string) {
    writeFileSync(join(directory, 'topics.json'), content)
  }

  const reading = { topicId: 'meetings', text: 'Leitura', certainty: 'medium', videoIds: ['video-1'] }

  it('has no readings when topics.json is missing', () => {
    expect(readTopicReadings(directory).size).toBe(0)
  })

  it('reads the reading of each topic', () => {
    writeReadings(JSON.stringify({ readings: [reading] }))

    expect(readTopicReadings(directory).get('meetings')).toEqual({
      text: 'Leitura',
      certainty: 'medium',
      videoIds: ['video-1'],
    })
  })

  it('refuses malformed JSON', () => {
    writeReadings('{')

    expect(() => readTopicReadings(directory)).toThrow('JSON malformado')
  })

  it('refuses a topic read twice', () => {
    writeReadings(JSON.stringify({ readings: [reading, reading] }))

    expect(() => readTopicReadings(directory)).toThrow('tema repetido: meetings')
  })
})
