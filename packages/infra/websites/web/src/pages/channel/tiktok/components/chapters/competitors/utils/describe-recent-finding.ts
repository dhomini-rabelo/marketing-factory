import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

export function describeRecentFinding({ post, day }: DatedPost, isLastPostKnown: boolean): string {
  const subject = isLastPostKnown ? 'O mais recente' : 'O mais recente entre os lidos'
  const opening = `${subject} é de ${formatDay(day)}`

  if (isMissing(post.views)) return `${opening}.`

  return `${opening}, com ${describeViews(post.views)} visualizações.`
}
