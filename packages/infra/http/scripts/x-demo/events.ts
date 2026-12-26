import type { XDemoEventKey } from './mention-pool'
import type { XDemoMention } from './mentions'
import type { XDemoRepresentative } from './people'
import type { XDemoPost } from './posts'
import { addDays } from './shared'

const MAX_EVIDENCE = 6

const EVENTS: { key: XDemoEventKey; kind: 'launch' | 'incident' | 'campaign' | 'other'; age: number; title: string }[] = [
  { key: 'press', kind: 'other', age: 250, title: 'Produto citado em listas e palestras' },
  { key: 'launch', kind: 'launch', age: 150, title: 'Lançamento do resumo em português' },
  { key: 'incident', kind: 'incident', age: 100, title: 'Queda do serviço e nomes trocados na transcrição' },
  { key: 'campaign', kind: 'campaign', age: 45, title: 'Campanha paga de comparação com concorrentes' },
]

export function buildEventIds(companyIndex: number): Record<XDemoEventKey, string> {
  const id = (key: XDemoEventKey) => `c${companyIndex + 1}-${key}`

  return { press: id('press'), launch: id('launch'), incident: id('incident'), campaign: id('campaign') }
}

type EventsInput = {
  companyIndex: number
  today: string
  posts: XDemoPost[]
  mentions: XDemoMention[]
  representatives: XDemoRepresentative[]
}

function findClosestPost<Post extends { publishedAt: string }>(posts: Post[], date: string): Post | undefined {
  const distance = (post: Post) => Math.abs(Date.parse(post.publishedAt) - Date.parse(date))

  return [...posts].sort((left, right) => distance(left) - distance(right))[0]
}

export function buildEvents({ companyIndex, today, posts, mentions, representatives }: EventsInput) {
  const ids = buildEventIds(companyIndex)
  const peoplePosts = representatives.flatMap((person) => person.posts.filter((post) => post.about !== 'other'))

  return EVENTS.map(({ key, kind, age, title }) => {
    const date = addDays(today, -age)
    const companyPost = findClosestPost(posts.filter((post) => !post.isReply), date)
    const personPost = key === 'press' ? undefined : findClosestPost(peoplePosts, date)
    const mentionUrls = mentions.filter((mention) => mention.eventId === ids[key]).map((mention) => mention.url)
    const evidenceUrls = [companyPost?.url, personPost?.url, ...mentionUrls]
      .filter((url): url is string => Boolean(url))
      .slice(0, MAX_EVIDENCE)

    return { id: ids[key], kind, date, title, evidenceUrls }
  })
}
