import type { XPost } from '@/api/models/x-competitor'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount, X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'

type XPostInteractionsProps = {
  post: XPost
}

export function XPostInteractions({ post }: XPostInteractionsProps) {
  const { indicators } = useXRound()
  const indicator = indicators?.posts.find((item) => item.url === post.url)
  const amount = indicators
    ? formatXCount(indicator?.interactions ?? null, post.metricsApproximate)
    : X_LOAD_FAILED

  return <span>Interações: {amount}</span>
}
