import { MAXIMUM_BATCH_ITEMS } from '@infra/http/routes/research-material/utils/research-material-limits'

const MAXIMUM_BATCH_BYTES = 800 * 1024
const ENVELOPE_BYTES = Buffer.byteLength(JSON.stringify({ items: [] }))
const SEPARATOR_BYTES = 1

export function toMaterialBatches<Item>(items: Item[]) {
  const batches: Item[][] = []
  let batch: Item[] = []
  let bytes = ENVELOPE_BYTES

  for (const item of items) {
    const itemBytes = Buffer.byteLength(JSON.stringify(item)) + SEPARATOR_BYTES
    const isBatchFull = batch.length === MAXIMUM_BATCH_ITEMS || bytes + itemBytes > MAXIMUM_BATCH_BYTES

    if (isBatchFull && batch.length > 0) {
      batches.push(batch)
      batch = []
      bytes = ENVELOPE_BYTES
    }
    batch.push(item)
    bytes += itemBytes
  }

  return batch.length > 0 ? [...batches, batch] : batches
}
