import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { instagramExternalPageDeliverySchema } from '@infra/http/routes/instagram/external-page-delivery-schema'
import { readExternalPages } from './read-external-pages'

const FIXTURES_FOLDER = join(__dirname, '..', 'fixtures', 'instagram')

describe('readExternalPages', () => {
  it('returns the bodies of the file, accepted by the external page route', () => {
    const pages = readExternalPages(FIXTURES_FOLDER) ?? []

    expect(pages.map(({ url }) => url)).toEqual([
      'https://example.com/avaliacoes',
      'https://example.com/outras-avaliacoes',
    ])

    for (const page of pages) {
      expect(instagramExternalPageDeliverySchema.parse(page)).toEqual(page)
    }
  })

  it('returns nothing when the folder has no external pages file', () => {
    const folderPath = mkdtempSync(join(tmpdir(), 'external-pages-'))

    expect(readExternalPages(folderPath)).toBeNull()

    rmSync(folderPath, { recursive: true, force: true })
  })
})
