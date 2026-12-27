import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

export function describeRecentFinding({ post, day }: DatedPost): string {
  const opening = `O mais recente é de ${formatDay(day)}`

  if (isMissing(post.views)) return `${opening}.`

  return `${opening}, com ${describeViews(post.views)} visualizações.`
}
