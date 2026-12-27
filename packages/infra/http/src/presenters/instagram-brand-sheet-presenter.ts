import type {
  InstagramBrandSheet,
  InstagramSheetFollowers,
  InstagramSheetOutsideFact,
  InstagramSheetPost,
} from '@domain/competitor-analysis'

type WithInstantText<Reading, Field extends keyof Reading> = Omit<Reading, Field> &
  Record<Field, string | null>

export type InstagramBrandSheetHttp = Omit<InstagramBrandSheet, 'followers' | 'posts' | 'outside'> & {
  followers: WithInstantText<InstagramSheetFollowers, 'readAt'>
  posts: Record<keyof InstagramBrandSheet['posts'], InstagramSheetPostHttp[]>
  outside: WithInstantText<InstagramSheetOutsideFact, 'readAt'>[]
}

type InstagramSheetPostHttp = Omit<InstagramSheetPost, 'publishedAt'> & { publishedAt: string }

export class InstagramBrandSheetPresenter {
  static toHttp(sheet: InstagramBrandSheet): InstagramBrandSheetHttp {
    return {
      ...sheet,
      followers: {
        ...sheet.followers,
        readAt: sheet.followers.readAt?.toISOString() ?? null,
      },
      posts: {
        own: sheet.posts.own.map(toHttpPost),
        mentioning: sheet.posts.mentioning.map(toHttpPost),
      },
      outside: sheet.outside.map((fact) => ({
        ...fact,
        readAt: fact.readAt?.toISOString() ?? null,
      })),
    }
  }
}

function toHttpPost(post: InstagramSheetPost): InstagramSheetPostHttp {
  return { ...post, publishedAt: post.publishedAt.toISOString() }
}
