import type { LinkedinPost } from '@/api/models/linkedin-competitor'

export const TRUNCATION_MARK = '…'

export function formatPostText(post: Pick<LinkedinPost, 'text' | 'textTruncated'>) {
  return post.textTruncated ? `${post.text}${TRUNCATION_MARK}` : post.text
}
