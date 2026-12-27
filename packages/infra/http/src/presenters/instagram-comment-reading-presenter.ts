import type {
  InstagramCommentReading,
  InstagramPostCommentReading,
} from '@domain/competitor-analysis'

export type InstagramCommentReadingHttp = Pick<
  InstagramCommentReading,
  'code' | 'comments' | 'notMeasured'
> & {
  readAt: string
}

export type InstagramPostCommentReadingHttp = Omit<InstagramPostCommentReading, 'readAt'> & {
  readAt: string
}

export class InstagramCommentReadingPresenter {
  static toHttp(reading: InstagramCommentReading): InstagramCommentReadingHttp {
    return {
      code: reading.code,
      readAt: reading.readAt.toISOString(),
      comments: reading.comments,
      notMeasured: reading.notMeasured,
    }
  }

  static toPostHttp(reading: InstagramPostCommentReading): InstagramPostCommentReadingHttp {
    return {
      readAt: reading.readAt.toISOString(),
      comments: reading.comments,
      readCount: reading.readCount,
      totalCount: reading.totalCount,
      notMeasured: reading.notMeasured,
    }
  }
}
