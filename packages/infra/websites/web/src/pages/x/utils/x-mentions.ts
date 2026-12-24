import type { XMention } from '@/api/models/x-competitor'

type XRivalCount = {
  rival: string
  count: number
}

export const X_VISIBLE_MENTIONS = 3

export function getXMentionInteractions(mention: XMention): number | null {
  const { likes, replies, reposts } = mention.metrics

  return likes === null || replies === null || reposts === null ? null : likes + replies + reposts
}

export function rankXMentions(mentions: XMention[]): XMention[] {
  return [...mentions].sort(
    (first, second) =>
      (getXMentionInteractions(second) ?? -1) - (getXMentionInteractions(first) ?? -1) ||
      second.publishedAt.localeCompare(first.publishedAt),
  )
}

export function countXRivals(mentions: XMention[]): XRivalCount[] {
  const rivals = new Map<string, XRivalCount>()

  for (const name of mentions.flatMap((mention) => mention.rivals)) {
    const normalized = name.trim().toLowerCase()
    const entry = rivals.get(normalized) ?? { rival: name.trim(), count: 0 }
    rivals.set(normalized, { ...entry, count: entry.count + 1 })
  }

  return [...rivals.values()].sort(
    (first, second) =>
      second.count - first.count || first.rival.localeCompare(second.rival, 'pt-BR'),
  )
}
