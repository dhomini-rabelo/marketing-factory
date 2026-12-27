import type { XCompetitor } from '@/api/models/x'
import {
  XBrandResponseAuthor,
  XBrandResponseStatus,
  type XMention,
} from '@/api/models/x-competitor'

export type XBrandReplyPair = {
  original: {
    url: string | null
    text: string | null
    textPt: string | null
    language: string | null
  }
  reply: {
    url: string | null
    text: string | null
    textPt: string | null
    language: string | null
    date: string | null
    isTruncated: boolean
    by: XBrandResponseAuthor | null
  }
}

export function listXBrandReplyPairs({ posts, mentions }: XCompetitor): XBrandReplyPair[] {
  const answered = mentions.filter(
    (mention) => mention.brandResponse?.status === XBrandResponseStatus.REPLIED,
  )
  const replyPosts = posts.filter((post) => post.isReply === true && !post.isRepost)
  const postUrls = new Set(replyPosts.map((post) => post.url))
  const fromPosts = replyPosts.map((post): XBrandReplyPair => {
    const mention = answered.find((item) => item.brandResponse?.url === post.url)

    return {
      original: mention
        ? toOriginal(mention)
        : {
            url: post.replyTo?.url ?? null,
            text: post.replyTo?.text ?? null,
            textPt: post.replyTo?.textPt ?? null,
            language: null,
          },
      reply: {
        url: post.url,
        text: post.text,
        textPt: post.textPt,
        language: post.language,
        date: post.publishedAt,
        isTruncated: post.textTruncated,
        by: XBrandResponseAuthor.COMPANY,
      },
    }
  })
  const fromMentions = answered
    .filter((mention) => !postUrls.has(mention.brandResponse?.url ?? ''))
    .map((mention): XBrandReplyPair => ({
      original: toOriginal(mention),
      reply: {
        url: mention.brandResponse?.url ?? null,
        text: mention.brandResponse?.text ?? null,
        textPt: mention.brandResponse?.textPt ?? null,
        language: null,
        date: mention.brandResponse?.date ?? null,
        isTruncated: false,
        by: mention.brandResponse?.by ?? null,
      },
    }))

  return [...fromPosts, ...fromMentions].sort((first, second) =>
    (second.reply.date ?? '').localeCompare(first.reply.date ?? ''),
  )
}

function toOriginal({ url, text, textPt, language }: XMention): XBrandReplyPair['original'] {
  return { url, text, textPt, language }
}
