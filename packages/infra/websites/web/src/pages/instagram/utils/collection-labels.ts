import { InstagramCollectionStatus } from '@/api/models/instagram'

export const COLLECTION_STATUS_LABELS: Record<InstagramCollectionStatus, string> = {
  [InstagramCollectionStatus.COMPLETE]: 'completa',
  [InstagramCollectionStatus.PARTIAL]: 'parcial',
}
