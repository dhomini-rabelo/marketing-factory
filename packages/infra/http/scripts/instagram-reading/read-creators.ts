import type { z } from 'zod'
import type { instagramCreatorDeliverySchema } from '@infra/http/routes/instagram/creator-delivery-schema'
import { readOptionalList } from './read-optional-list'

const CREATORS_FILE = 'criadores.json'

type CreatorDelivery = z.input<typeof instagramCreatorDeliverySchema>

type CreatorEntry = CreatorDelivery & { handle: string }

export function readCreators(folderPath: string) {
  const entries = readOptionalList<CreatorEntry>(folderPath, CREATORS_FILE)

  return entries?.map(({ handle, ...body }) => ({ handle, body })) ?? null
}
