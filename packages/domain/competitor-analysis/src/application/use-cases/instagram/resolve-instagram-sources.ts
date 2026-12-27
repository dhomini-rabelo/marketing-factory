import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import {
  findInstagramFact,
  InstagramCollectionMaterial,
} from '@domain/competitor-analysis/application/validation/instagram-sources'
import type {
  InstagramCommentSource,
  InstagramCount,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import type { InstagramExternalFact } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export type InstagramResolvedCount = InstagramCount & { value: number; of: number }

export type InstagramPostSource = { code: string; link: string; account: string | null }

export type InstagramFactSource = Omit<
  InstagramExternalFact,
  'questionIds' | 'brand' | 'subject' | 'subjectMentions'
> & {
  publisher: string | null
  url: string
  readAt: Date
}

export type InstagramCreatorSource = { handle: string; link: string }

export type InstagramProfileSource = {
  handle: string
  link: string
  followers: number
  followersReadAt: Date
}

export type InstagramResolvedCommentSource = InstagramCommentSource & { link: string }

export function resolveInstagramCounts(counts: InstagramCount[]): InstagramResolvedCount[] {
  return counts.map((count) => ({
    ...count,
    value: count.group.length,
    of: count.total.length,
  }))
}

export function resolveInstagramPostSources(
  postCodes: string[],
  material: InstagramCollectionMaterial,
): InstagramPostSource[] {
  return postCodes.flatMap((code) => {
    const post = material.posts.find((other) => other.code === code)

    return post ? [{ code, link: post.link, account: post.account }] : []
  })
}

export function resolveInstagramFactSources(
  factIds: string[],
  material: InstagramCollectionMaterial,
): InstagramFactSource[] {
  return factIds.flatMap((factId) => {
    const found = findInstagramFact(material, factId)

    if (found === null) {
      return []
    }

    const { page, fact } = found

    return [
      {
        id: fact.id,
        statement: fact.statement,
        excerpt: fact.excerpt,
        excerptKind: fact.excerptKind,
        figure: fact.figure,
        sample: fact.sample,
        publisher: page.publisher,
        url: page.url,
        publishedAt: fact.publishedAt,
        readAt: page.readAt,
        market: fact.market,
        isSelfDeclared: fact.isSelfDeclared,
      },
    ]
  })
}

export function resolveInstagramCreatorSources(handles: string[]): InstagramCreatorSource[] {
  return handles.map((handle) => ({ handle, link: toProfileLink(handle) }))
}

export function resolveInstagramProfileSources(
  handles: string[],
  material: InstagramCollectionMaterial,
): InstagramProfileSource[] {
  return handles.flatMap((handle) => {
    const profile = material.profiles.find(
      (other) => other.handle === normalizeInstagramHandle(handle),
    )

    if (!profile || profile.followers === null || profile.followersReadAt === null) {
      return []
    }

    return [
      {
        handle: profile.handle,
        link: toProfileLink(profile.handle),
        followers: profile.followers,
        followersReadAt: profile.followersReadAt,
      },
    ]
  })
}

export function resolveInstagramCommentSources(
  comments: InstagramCommentSource[],
  material: InstagramCollectionMaterial,
): InstagramResolvedCommentSource[] {
  return comments.flatMap((comment) => {
    const post = material.posts.find((other) => other.code === comment.postCode)

    return post ? [{ ...comment, link: post.link }] : []
  })
}

function toProfileLink(handle: string): string {
  return `https://www.instagram.com/${handle}/`
}
