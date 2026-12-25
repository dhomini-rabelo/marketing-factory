import { ID } from '@domain/base'

export interface PostImageKey {
  projectId: ID
  date: string
  title: string
  slot: number
}

export interface PostImage extends PostImageKey {
  mime: string
  data: Uint8Array
  updatedAt: Date
}

export type PostImageSummary = Omit<PostImage, 'data' | 'updatedAt'> & { size: number }
