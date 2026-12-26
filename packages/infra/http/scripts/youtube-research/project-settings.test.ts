import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { readProjectSettings } from './project-settings'

const settings = {
  project: { id: 'project-1', name: 'Agenda' },
  homeMarket: { name: 'Portugal', language: 'pt-PT', currency: 'EUR' },
  competitors: [{ key: 'marcaja', name: 'MarcaJá', channel: null, patterns: { mention: 'marcaja' } }],
}

describe('readProjectSettings', () => {
  let directory: string

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-settings-'))
  })

  afterAll(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function read(content: object) {
    writeFileSync(join(directory, 'pesquisa.json'), JSON.stringify(content))

    return readProjectSettings(directory)
  }

  it('reads the home market and the competitors, without the map of other brands', () => {
    expect(read(settings)).toEqual({
      homeMarket: settings.homeMarket,
      competitors: [{ key: 'marcaja', name: 'MarcaJá', channel: null }],
    })
  })

  it.each([
    [{ ...settings, competitors: [] }, 'campo competitors'],
    [{ ...settings, homeMarket: { name: 'Portugal' } }, 'campo homeMarket.language'],
    [{ ...settings, competitors: [{ key: 'marcaja', name: 'MarcaJá' }] }, 'campo competitors.0.channel'],
  ])('names the wrong field of %j', (content, field) => {
    expect(() => read(content)).toThrow(field)
  })
})
