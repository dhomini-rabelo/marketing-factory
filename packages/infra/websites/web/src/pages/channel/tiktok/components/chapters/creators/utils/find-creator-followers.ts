import type { TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

export function findCreatorFollowers(study: TiktokPagesStudy | null, account: string): string | null {
  const followers = study?.profiles.find(
    (profile) =>
      'creator' in profile.owner && profile.account?.toLowerCase() === account.toLowerCase(),
  )?.followers

  return followers === undefined || isMissing(followers) ? null : followers
}
