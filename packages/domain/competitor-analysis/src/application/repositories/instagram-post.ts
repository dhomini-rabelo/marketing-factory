import { ID } from '@domain/base'
import type {
  InstagramPost,
  InstagramPostTopic,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

export type InstagramPostKey = {
  collectionId: ID
  code: string
}

export type InstagramPostState = {
  post: InstagramPost
  topics: InstagramPostTopic[]
}

export abstract class InstagramPostRepository {
  abstract findPost(key: InstagramPostKey): Promise<InstagramPostState | null>
  abstract listPosts(collectionId: ID): Promise<InstagramPostState[]>
  abstract savePost(state: InstagramPostState): Promise<void>
}
