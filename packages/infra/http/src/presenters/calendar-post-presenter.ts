import type { Serialize } from '@domain/base'
import type { CalendarPostWithImages, PostImageSummary } from '@domain/projects'

export type PostImageHttp = Pick<Serialize<PostImageSummary>, 'slot' | 'mime' | 'size'>

export type CalendarPostHttp = Omit<Serialize<CalendarPostWithImages>, 'projectId' | 'images'> & {
  images: PostImageHttp[]
}

export class CalendarPostPresenter {
  static toHttp(post: CalendarPostWithImages): CalendarPostHttp {
    return {
      date: post.date,
      title: post.title,
      content: post.content,
      updatedAt: post.updatedAt.toISOString(),
      images: post.images.map((image) => ({ slot: image.slot, mime: image.mime, size: image.size })),
    }
  }
}
