import type { InstagramCollectionSummary } from '@/api/models/instagram'
import type { RoundOption } from '@/layout/components/research/round-select'
import { COLLECTION_STATUS_LABELS } from '@/pages/instagram/utils/collection-labels'
import { formatDate } from '@/pages/instagram/utils/format'

export function buildCollectionOptions(collections: InstagramCollectionSummary[]): RoundOption[] {
  return collections.map((collection) => ({
    id: collection.id,
    label: [
      `Coleta de ${formatDate(collection.startedAt)}`,
      ...(collection.isLatest ? ['a última'] : []),
      COLLECTION_STATUS_LABELS[collection.status],
    ].join(' · '),
  }))
}
