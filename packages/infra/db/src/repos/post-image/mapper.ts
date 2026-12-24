import { createID } from '@domain/base'
import { PostImage, PostImageSummary } from '@domain/projects'

export type PostImageRecord = {
  projectId: string
  date: string
  title: string
  slot: number
  mime: string
  data: Buffer
  updatedAt: string
}

export type PostImageSummaryRecord = Omit<PostImageRecord, 'data' | 'updatedAt'> & { size: number }

export class PostImageMapper {
  static toPersistence(image: PostImage): PostImageRecord {
    return {
      projectId: image.projectId.toValue(),
      date: image.date,
      title: image.title,
      slot: image.slot,
      mime: image.mime,
      data: Buffer.from(image.data),
      updatedAt: image.updatedAt.toISOString(),
    }
  }

  static toDomain(record: PostImageRecord): PostImage {
    return {
      projectId: createID(record.projectId),
      date: record.date,
      title: record.title,
      slot: record.slot,
      mime: record.mime,
      data: new Uint8Array(record.data),
      updatedAt: new Date(record.updatedAt),
    }
  }

  static toSummaryDomain(record: PostImageSummaryRecord): PostImageSummary {
    return {
      projectId: createID(record.projectId),
      date: record.date,
      title: record.title,
      slot: record.slot,
      mime: record.mime,
      size: record.size,
    }
  }
}
