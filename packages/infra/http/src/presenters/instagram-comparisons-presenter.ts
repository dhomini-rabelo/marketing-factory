import type { InstagramComparisons } from '@domain/competitor-analysis'

export type InstagramComparisonsHttp = Omit<InstagramComparisons, 'collectionId' | 'readAt'> & {
  collectionId: string
  readAt: string | null
}

export class InstagramComparisonsPresenter {
  static toHttp({
    collectionId,
    readAt,
    ...comparisons
  }: InstagramComparisons): InstagramComparisonsHttp {
    return {
      ...comparisons,
      collectionId: collectionId.toString(),
      readAt: readAt?.toISOString() ?? null,
    }
  }
}
