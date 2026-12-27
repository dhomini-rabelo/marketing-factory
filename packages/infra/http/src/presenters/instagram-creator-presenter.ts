import type {
  InstagramCreator,
  InstagramCreatorConnection,
  InstagramCreatorFollowers,
  InstagramCreatorFoundThrough,
  InstagramCreatorFollowersReading,
  InstagramCreatorLastVideo,
  InstagramDescribedCreator,
} from '@domain/competitor-analysis'

type Serialized<Value, DateField extends keyof Value> = Omit<Value, DateField> &
  Record<DateField, string>

export type InstagramCreatorHttp = Pick<
  InstagramCreator,
  | 'handle'
  | 'language'
  | 'accountType'
  | 'area'
  | 'areaDetail'
  | 'audience'
  | 'profileUnavailable'
  | 'hasPartnershipNotice'
  | 'notMeasured'
> & {
  profileUrl: string
  readAt: string
  followers: Serialized<InstagramCreatorFollowers, 'readAt'> | null
  foundThrough: Serialized<InstagramCreatorFoundThrough, 'foundAt'>[]
  connections: Serialized<InstagramCreatorConnection, 'readAt'>[] | null
}

export type InstagramCreatorListItemHttp = Omit<InstagramCreatorHttp, 'followers'> &
  Pick<
    InstagramDescribedCreator,
    'habitualViews' | 'citedTools' | 'videos' | 'isInLibrary' | 'notMeasured'
  > & {
    followers: Serialized<InstagramCreatorFollowersReading, 'readAt'> | null
    lastVideo: Serialized<InstagramCreatorLastVideo, 'publishedAt' | 'tabReadAt'> | null
  }

export class InstagramCreatorPresenter {
  static toListItemHttp(described: InstagramDescribedCreator): InstagramCreatorListItemHttp {
    const { followers, lastVideo } = described

    return {
      ...InstagramCreatorPresenter.toHttp(described.creator),
      followers: followers ? { ...followers, readAt: followers.readAt.toISOString() } : null,
      habitualViews: described.habitualViews,
      lastVideo: lastVideo
        ? {
            publishedAt: lastVideo.publishedAt.toISOString(),
            tabReadAt: lastVideo.tabReadAt.toISOString(),
          }
        : null,
      citedTools: described.citedTools,
      videos: described.videos,
      isInLibrary: described.isInLibrary,
      notMeasured: described.notMeasured,
    }
  }

  static toHttp(creator: InstagramCreator): InstagramCreatorHttp {
    const followers = creator.followers
      ? { ...creator.followers, readAt: creator.followers.readAt.toISOString() }
      : null

    return {
      handle: creator.handle,
      profileUrl: `https://www.instagram.com/${creator.handle}/`,
      language: creator.language,
      readAt: creator.readAt.toISOString(),
      accountType: creator.accountType,
      area: creator.area,
      areaDetail: creator.areaDetail,
      audience: creator.audience,
      profileUnavailable: creator.profileUnavailable,
      followers,
      foundThrough: creator.foundThrough.map((found) => ({
        ...found,
        foundAt: found.foundAt.toISOString(),
      })),
      connections:
        creator.connections?.map((connection) => ({
          ...connection,
          readAt: connection.readAt.toISOString(),
        })) ?? null,
      hasPartnershipNotice: creator.hasPartnershipNotice,
      notMeasured: creator.notMeasured,
    }
  }
}
