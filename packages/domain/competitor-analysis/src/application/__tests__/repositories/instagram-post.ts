import { ID } from '@domain/base'
import {
  InstagramPostKey,
  InstagramPostRepository,
  InstagramPostState,
} from '@domain/competitor-analysis/application/repositories/instagram-post'

export class InMemoryInstagramPostRepository extends InstagramPostRepository {
  public states: InstagramPostState[] = []

  async findPost(key: InstagramPostKey): Promise<InstagramPostState | null> {
    const states = await this.listPosts(key.collectionId)

    return states.find(({ post }) => post.code === key.code) ?? null
  }

  async listPosts(collectionId: ID): Promise<InstagramPostState[]> {
    return this.states.filter(({ post }) => post.collectionId.isEqual(collectionId))
  }

  async savePost(state: InstagramPostState): Promise<void> {
    const stored = await this.findPost(state.post)

    this.states = [...this.states.filter((other) => other !== stored), state]
  }
}
