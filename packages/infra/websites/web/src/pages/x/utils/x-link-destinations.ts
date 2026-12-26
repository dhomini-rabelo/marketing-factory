import { XLinkPlacement, type XPost } from '@/api/models/x-competitor'
import { X_DESTINATION_LABELS } from './x-labels'

const UNKNOWN_DESTINATION = 'Destino não registrado'

export type XDestinationRow = {
  label: string
  posts: XPost[]
  inPost: number
  inFirstReply: number
  offers: string[]
  urls: string[]
}

export function listXDestinations(posts: XPost[]): XDestinationRow[] {
  const links = posts.flatMap((post) =>
    post.links.map((link) => ({
      post,
      link,
      label: link.destination ? X_DESTINATION_LABELS[link.destination] : UNKNOWN_DESTINATION,
    })),
  )

  return [...new Set(links.map((item) => item.label))]
    .map((label) => {
      const items = links.filter((item) => item.label === label)
      const countPlaced = (placement: XLinkPlacement) =>
        new Set(items.filter((item) => item.link.placement === placement).map((item) => item.post))
          .size

      return {
        label,
        posts: [...new Set(items.map((item) => item.post))],
        inPost: countPlaced(XLinkPlacement.POST),
        inFirstReply: countPlaced(XLinkPlacement.FIRST_REPLY),
        offers: [...new Set(items.flatMap((item) => item.link.offer?.trim() || []))],
        urls: [...new Set(items.map((item) => item.link.url))],
      }
    })
    .sort((first, second) => second.posts.length - first.posts.length)
}
