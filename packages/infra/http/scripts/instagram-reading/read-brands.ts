import { z } from 'zod'
import { instagramExternalPageDeliverySchema } from '@infra/http/routes/instagram/external-page-delivery-schema'
import { instagramPostDeliverySchema } from '@infra/http/routes/instagram/post-delivery-schema'
import { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import { readCheckedFile } from './read-checked-file'
import type { readExternalPages } from './read-external-pages'

const BRANDS_FILE = 'marcas.json'

const factBrandSchema =
  instagramExternalPageDeliverySchema.shape.facts.element.shape.brand.unwrap().unwrap()

const [, profileRecordSchema] = instagramSessionBlockSchema.shape.records.unwrap().element.options

const brandsFileSchema = z.strictObject({
  facts: z.record(z.string(), factBrandSchema),
  profiles: z.array(profileRecordSchema),
  mentions: z.array(
    z.strictObject({ code: z.string().min(1), body: instagramPostDeliverySchema }),
  ),
})

type Brands = z.input<typeof brandsFileSchema>

type ExternalPages = ReturnType<typeof readExternalPages>

export function readBrands(folderPath: string) {
  return readCheckedFile(folderPath, BRANDS_FILE, brandsFileSchema)
}

export function markPageFacts(pages: ExternalPages, brandsByFactId: Brands['facts']): ExternalPages {
  assertKnownFacts(pages, brandsByFactId)

  return (
    pages?.map((page) => ({
      ...page,
      facts: page.facts.map((fact) => {
        const brand = brandsByFactId[fact.id]

        return brand ? { ...fact, brand } : fact
      }),
    })) ?? null
  )
}

function assertKnownFacts(pages: ExternalPages, brandsByFactId: Brands['facts']) {
  const factIds = new Set(pages?.flatMap((page) => page.facts.map((fact) => fact.id)))
  const unknownFields = Object.keys(brandsByFactId)
    .filter((factId) => !factIds.has(factId))
    .map((factId) => `facts.${factId}`)

  if (unknownFields.length > 0) {
    throw new Error(
      `${BRANDS_FILE} aponta fatos que as páginas de fora não têm: ${unknownFields.join(', ')}`,
    )
  }
}
