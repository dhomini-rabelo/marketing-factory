import type { XCompetitor } from '@/api/models/x'
import { type XSignal, XSignalOrigin } from '@/api/models/x-competitor'
import { getXPostNumber } from './x-focus-key'

export function listXOfficialReplies({ signals, representatives }: XCompetitor): XSignal[] {
  const personalPosts = new Set(
    representatives.flatMap(({ posts }) => posts.map((post) => getXPostNumber(post.url))),
  )

  return signals.filter(
    (signal) =>
      signal.origin === XSignalOrigin.REPLY &&
      !personalPosts.has(getXPostNumber(signal.sourceUrl)),
  )
}
