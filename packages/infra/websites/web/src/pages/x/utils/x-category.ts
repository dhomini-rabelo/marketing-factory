import type { XCategoryDocument, XCategoryPost } from '@/api/models/x-round-document'
import { getXPostNumber } from './x-focus-key'

export type XCategoryQuote = {
  url: string
  text: string | null
  textPt: string | null
  language: string | null
  date: string | null
  isTruncated: boolean
}

function listSources(category: XCategoryDocument): XCategoryQuote[] {
  return [
    ...(category.posts ?? []).map((post) => ({
      url: post.url,
      text: post.text,
      textPt: post.textPt,
      language: post.language,
      date: post.publishedAt,
      isTruncated: post.textTruncated === true,
    })),
    ...category.requests.map((request) => ({
      url: request.url,
      text: request.text,
      textPt: request.textPt,
      language: request.language,
      date: request.publishedAt,
      isTruncated: false,
    })),
    ...category.signals.map((signal) => ({
      url: signal.sourceUrl,
      text: signal.quote,
      textPt: signal.quotePt,
      language: signal.language,
      date: signal.date,
      isTruncated: false,
    })),
  ]
}

export function listXCategoryQuotes(
  category: XCategoryDocument,
  urls: string[],
): XCategoryQuote[] {
  const sources = listSources(category)

  return urls.map((url) => {
    const number = getXPostNumber(url) ?? url
    const source = sources.find((item) => (getXPostNumber(item.url) ?? item.url) === number)

    return (
      source ?? { url, text: null, textPt: null, language: null, date: null, isTruncated: false }
    )
  })
}

function countInteractions({ metrics }: XCategoryPost): number {
  const shown = [metrics.likes, metrics.replies, metrics.reposts, metrics.bookmarks].filter(
    (value) => value !== null,
  )

  return shown.length === 0 ? -1 : shown.reduce((total, value) => total + value, 0)
}

export function rankXCategoryPosts(posts: XCategoryPost[]): XCategoryPost[] {
  return [...posts].sort((first, second) => countInteractions(second) - countInteractions(first))
}
