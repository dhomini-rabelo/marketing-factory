import type { InstagramSheetFollowers } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/instagram-brand-sheet'
import type { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

const PROFILE_NOT_SAVED = 'o perfil não foi gravado nesta coleta'
const FOLLOWERS_NOT_READ = 'a leitura do perfil não trouxe os seguidores'

export function describeBrandFollowers(input: {
  profiles: InstagramProfile[]
  posts: InstagramPost[]
}): InstagramSheetFollowers {
  const readings = [
    ...input.profiles.flatMap((profile) =>
      toReading({
        value: profile.followers,
        readAt: profile.followersReadAt,
        source: profile.followersSource,
      }),
    ),
    ...input.posts.flatMap((post) =>
      toReading({ value: post.facts.followers, readAt: post.followersReadAt, source: post.link }),
    ),
  ]
  const [newest] = readings.sort((left, right) => right.readAt.getTime() - left.readAt.getTime())

  if (newest) {
    return { ...newest, reason: null }
  }

  const savedReason = input.profiles.find((profile) => profile.notMeasured.followers)?.notMeasured
    .followers

  const missingReason = input.profiles.length === 0 ? PROFILE_NOT_SAVED : FOLLOWERS_NOT_READ

  return { value: null, readAt: null, source: null, reason: savedReason ?? missingReason }
}

function toReading(input: { value: number | null; readAt: Date | null; source: string | null }) {
  const { value, readAt, source } = input

  return value === null || readAt === null ? [] : [{ value, readAt, source }]
}
