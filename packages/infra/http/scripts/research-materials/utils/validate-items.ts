import { researchMaterialItemSchema } from '@infra/http/routes/research-material/research-material-schemas'
import { countByLabel, describeCounts } from './count-items'
import { ImportRefusal } from './import-refusal'
import type { OriginReading } from './origin-reading'

function labelledItems(readings: OriginReading[]) {
  return readings.flatMap(({ research, items }) =>
    items.map((item) => ({ research, item, label: `${research}/${item.kind}` })),
  )
}

export function refuseRepeatedKeys(readings: OriginReading[]) {
  const seen = new Set<string>()
  const repeated: string[] = []

  for (const { item, label } of labelledItems(readings)) {
    const key = JSON.stringify([label, item.itemKey])

    if (seen.has(key)) {
      repeated.push(label)
    }

    seen.add(key)
  }

  if (repeated.length > 0) {
    throw new ImportRefusal(
      `Chaves repetidas no lote; nada foi gravado: ${describeCounts(countByLabel(repeated))}`,
    )
  }
}

export function validateItems(readings: OriginReading[]) {
  const checked = labelledItems(readings).map(({ research, item, label }) => ({
    research,
    label,
    result: researchMaterialItemSchema.safeParse(item),
  }))
  const invalid = checked.filter(({ result }) => !result.success).map(({ label }) => label)

  if (invalid.length > 0) {
    throw new ImportRefusal(
      `Itens fora dos limites da rota; nada foi gravado: ${describeCounts(countByLabel(invalid))}`,
    )
  }

  return checked.flatMap(({ research, result }) => (result.success ? [{ ...result.data, research }] : []))
}
