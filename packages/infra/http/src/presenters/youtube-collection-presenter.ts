import type { YoutubeCollection, YoutubeCollectionDocument } from '@domain/competitor-analysis'

export type YoutubeCollectionHttp = YoutubeCollectionDocument

export class YoutubeCollectionPresenter {
  static toHttp(collection: YoutubeCollection): YoutubeCollectionHttp {
    return collection.props.document
  }
}
