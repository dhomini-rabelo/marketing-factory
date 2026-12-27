import { CreatorsPaceStack } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-stack'
import { describeWindowCounts } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'
import {
  describeLastPost,
  describeMedian,
  describeMedianBase,
  describeStandstill,
  describeUnmeasured,
} from '@/pages/channel/tiktok/utils/describe-readings'
import { formatFollowers, formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

const PROFILE_COLUMNS = 4

export function listPaceCells(creator: CreatorReading) {
  const { profile, measured } = creator

  if (measured === null) {
    const reason = <span className="italic text-attention">{describeUnmeasured(creator)}</span>

    return [{ content: reason, span: PROFILE_COLUMNS }]
  }

  const followers = profile?.followers
  const { postsPerWeek } = measured.rhythm

  return [
    followers === undefined ? (
      'sem dado'
    ) : (
      <ValueText value={isMissing(followers) ? followers : formatFollowers(followers)} />
    ),
    <CreatorsPaceStack note={describeWindowCounts(measured)}>
      {postsPerWeek === null ? 'sem número' : formatNumber(postsPerWeek)}
    </CreatorsPaceStack>,
    <CreatorsPaceStack note={describeMedianBase(measured)}>
      {describeMedian(measured.reading.posts.map((dated) => dated.post))}
    </CreatorsPaceStack>,
    <CreatorsPaceStack note={describeStandstill(measured)}>{describeLastPost(measured)}</CreatorsPaceStack>,
  ]
}
