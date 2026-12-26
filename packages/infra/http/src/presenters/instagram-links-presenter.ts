import type {
  InstagramCollectedLinks,
  InstagramHashtag,
  InstagramLink,
  InstagramOpenedVideo,
  InstagramProfile,
} from '@domain/competitor-analysis'

export type InstagramOpenedVideoHttp = Omit<
  InstagramOpenedVideo,
  'likesReadAt' | 'commentsReadAt'
> & {
  likesReadAt: string | null
  commentsReadAt: string | null
}

export type InstagramLinkHttp = Omit<InstagramLink, 'collectionId' | 'readAt' | 'openedVideo'> & {
  readAt: string
  openedVideo: InstagramOpenedVideoHttp | null
}

export type InstagramProfileHttp = Omit<
  InstagramProfile,
  'collectionId' | 'competitorId' | 'followersReadAt'
> & {
  competitorId: string | null
  followersReadAt: string | null
}

export type InstagramHashtagHttp = Omit<InstagramHashtag, 'collectionId'>

export type InstagramCollectedLinksHttp = Pick<
  InstagramCollectedLinks,
  'notMeasured' | 'selected'
> & {
  links: InstagramLinkHttp[]
  profiles: InstagramProfileHttp[]
  hashtags: InstagramHashtagHttp[]
}

export class InstagramLinksPresenter {
  static toHttp(collected: InstagramCollectedLinks): InstagramCollectedLinksHttp {
    return {
      links: collected.links.map(InstagramLinksPresenter.toLinkHttp),
      profiles: collected.profiles.map(InstagramLinksPresenter.toProfileHttp),
      hashtags: collected.hashtags.map(InstagramLinksPresenter.toHashtagHttp),
      notMeasured: collected.notMeasured,
      selected: collected.selected,
    }
  }

  private static toLinkHttp(link: InstagramLink): InstagramLinkHttp {
    const { collectionId: _collectionId, readAt, openedVideo, ...fields } = link

    return {
      ...fields,
      readAt: readAt.toISOString(),
      openedVideo: openedVideo && {
        ...openedVideo,
        likesReadAt: openedVideo.likesReadAt?.toISOString() ?? null,
        commentsReadAt: openedVideo.commentsReadAt?.toISOString() ?? null,
      },
    }
  }

  private static toProfileHttp(profile: InstagramProfile): InstagramProfileHttp {
    const { collectionId: _collectionId, competitorId, followersReadAt, ...fields } = profile

    return {
      ...fields,
      competitorId: competitorId?.toValue() ?? null,
      followersReadAt: followersReadAt?.toISOString().slice(0, 10) ?? null,
    }
  }

  private static toHashtagHttp(hashtag: InstagramHashtag): InstagramHashtagHttp {
    const { collectionId: _collectionId, ...fields } = hashtag

    return fields
  }
}
