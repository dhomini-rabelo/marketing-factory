import { z } from 'zod'
import { instagramSummaryDeliverySchema } from '@infra/http/routes/instagram/summary-delivery-schema'
import { readCheckedFile } from './read-checked-file'

const SUMMARY_FILE = 'resumo.json'

const summaryFileSchema = z.strictObject({ body: instagramSummaryDeliverySchema })

export function readSummary(folderPath: string) {
  return readCheckedFile(folderPath, SUMMARY_FILE, summaryFileSchema)?.body ?? null
}
