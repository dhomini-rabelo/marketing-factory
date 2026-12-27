import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { instagramCreatorDeliverySchema } from '@infra/http/routes/instagram/creator-delivery-schema'
import { readCreators } from './read-creators'

const FIXTURES_FOLDER = join(__dirname, '..', 'fixtures', 'instagram')

describe('readCreators', () => {
  it('splits each entry into the handle and a body the creator route accepts', () => {
    const creators = readCreators(FIXTURES_FOLDER) ?? []

    expect(creators.map(({ handle }) => handle)).toEqual(['criadora.exemplo', 'criador_exemplo'])

    for (const { body } of creators) {
      expect(instagramCreatorDeliverySchema.parse(body)).toEqual(body)
    }
  })

  it('keeps every value of the file', () => {
    const entries = JSON.parse(readFileSync(join(FIXTURES_FOLDER, 'criadores.json'), 'utf8'))

    const creators = readCreators(FIXTURES_FOLDER) ?? []

    expect(creators.map(({ handle, body }) => ({ handle, ...body }))).toEqual(entries)
  })

  it('returns nothing when the folder has no creators file', () => {
    const folderPath = mkdtempSync(join(tmpdir(), 'creators-'))

    expect(readCreators(folderPath)).toBeNull()

    rmSync(folderPath, { recursive: true, force: true })
  })
})
