import type { z } from 'zod'
import type { instagramExternalPageDeliverySchema } from '@infra/http/routes/instagram/external-page-delivery-schema'
import { readOptionalList } from './read-optional-list'

const EXTERNAL_PAGES_FILE = 'paginas-de-fora.json'

type ExternalPageDelivery = z.input<typeof instagramExternalPageDeliverySchema>

export function readExternalPages(folderPath: string) {
  return readOptionalList<ExternalPageDelivery>(folderPath, EXTERNAL_PAGES_FILE)
}
