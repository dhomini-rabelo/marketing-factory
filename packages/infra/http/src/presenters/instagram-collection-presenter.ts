import type {
  InstagramCollection,
  InstagramCollectionProgress,
  InstagramCollectionStatus,
  InstagramCollectionSummary,
  InstagramOpenedBy,
} from '@domain/competitor-analysis'

export type InstagramCollectionHttp = {
  id: string
  startedAt: string
  openedBy: `${InstagramOpenedBy}`
}

export type InstagramCollectionSummaryHttp = InstagramCollectionHttp & {
  status: `${InstagramCollectionStatus}`
  isLatest: boolean
}

export type InstagramCollectionProgressHttp = {
  id: string
  startedAt: string
  status: `${InstagramCollectionStatus}`
  steps: InstagramCollectionProgress['steps']
  pages: InstagramCollectionProgress['pages']
  posts: InstagramCollectionProgress['posts']
}

export class InstagramCollectionPresenter {
  static toHttp(collection: InstagramCollection): InstagramCollectionHttp {
    return {
      id: collection.id.toValue(),
      startedAt: collection.props.startedAt.toISOString().slice(0, 10),
      openedBy: collection.props.openedBy,
    }
  }

  static toListHttp(result: { collections: InstagramCollectionSummary[] }): {
    collections: InstagramCollectionSummaryHttp[]
  } {
    return {
      collections: result.collections.map((summary) => ({
        ...InstagramCollectionPresenter.toHttp(summary.collection),
        status: summary.status,
        isLatest: summary.isLatest,
      })),
    }
  }

  static toProgressHttp(progress: InstagramCollectionProgress): InstagramCollectionProgressHttp {
    const { id, startedAt } = InstagramCollectionPresenter.toHttp(progress.collection)

    return {
      id,
      startedAt,
      status: progress.status,
      steps: progress.steps,
      pages: progress.pages,
      posts: progress.posts,
    }
  }
}
