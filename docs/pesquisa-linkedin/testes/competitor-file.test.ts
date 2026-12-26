import { describe, expect, it } from 'vitest'

import type { JsonRecord } from './check-utils'
import { checkCompetitorFile } from './competitor-file'
import { readExample } from './example-files'

const NOW = new Date('2026-12-06T18:20:00Z')

function loadFile(): JsonRecord {
  return structuredClone(readExample('concorrente-exemplo.json'))
}

function postsOf(file: JsonRecord): JsonRecord[] {
  return file.posts as JsonRecord[]
}

function peopleOf(file: JsonRecord): JsonRecord {
  return file.people as JsonRecord
}

function representativesOf(file: JsonRecord): JsonRecord[] {
  return peopleOf(file).representatives as JsonRecord[]
}

function newsletterItemOf(file: JsonRecord): JsonRecord {
  const newsletter = file.newsletter as JsonRecord
  return (newsletter.items as JsonRecord[])[0]
}

function authoredPost(position: number): JsonRecord {
  return {
    publishedAt: '2026-11-20',
    format: 'text',
    text: `Post autoral ${position}`,
    links: [],
    hashtags: [],
    reactions: 10,
    comments: 1,
    reposts: 0,
    author: 'Alfa Pesquisa',
    isRepost: false,
    isPinned: false,
    url: `https://www.linkedin.com/feed/update/urn:li:activity:70000000000000009${position}/`,
    textTruncated: false,
  }
}

function fieldsOf(result: ReturnType<typeof checkCompetitorFile>): string[] {
  return result.issues.map((issue) => issue.field)
}

function representativePost(position: number): JsonRecord {
  return {
    publishedAt: '2026-11-20',
    format: 'text',
    text: `Post do representante ${position}`,
    textTruncated: false,
    reactions: 1,
    comments: 0,
    reposts: 0,
    isRepost: false,
    url: `https://www.linkedin.com/feed/update/urn:li:activity:70000000000000008${position}/`,
  }
}

describe('competitor file checker', () => {
  it('T01 rejects a post without publishedAt and names the field', () => {
    const file = loadFile()
    delete postsOf(file)[0].publishedAt

    const result = checkCompetitorFile(file, { now: NOW })

    expect(result.ok).toBe(false)
    expect(fieldsOf(result)).toContain('posts[0].publishedAt')
  })

  it('T02 rejects 51 authored posts and accepts 50', () => {
    const file = loadFile()
    file.posts = Array.from({ length: 51 }, (_, position) => authoredPost(position))

    const rejected = checkCompetitorFile(file, { now: NOW })
    file.posts = (file.posts as JsonRecord[]).slice(0, 50)
    const accepted = checkCompetitorFile(file, { now: NOW })

    expect(rejected.ok).toBe(false)
    expect(fieldsOf(rejected)).toContain('posts')
    expect(accepted.ok).toBe(true)
  })

  it('T03 rejects an authored post older than 90 days and accepts old pinned posts and reposts, marked', () => {
    const file = loadFile()
    const authored = authoredPost(1)
    authored.publishedAt = '2026-09-06'
    postsOf(file).push(authored)

    const rejected = checkCompetitorFile(file, { now: NOW })
    postsOf(file).pop()
    const accepted = checkCompetitorFile(file, { now: NOW })
    const outsideWindow = postsOf(file).filter((post) => String(post.publishedAt) < '2026-09-07')

    expect(rejected.ok).toBe(false)
    expect(fieldsOf(rejected)).toContain(`posts[${postsOf(file).length}].publishedAt`)
    expect(accepted.ok).toBe(true)
    expect(outsideWindow).toHaveLength(1)
    expect(outsideWindow[0].isPinned).toBe(true)
    expect(postsOf(file).some((post) => post.isRepost === true)).toBe(true)
  })

  it('T03 accepts a repost older than 90 days when it is marked as a repost', () => {
    const file = loadFile()
    const repost = authoredPost(2)
    repost.publishedAt = '2026-01-10'
    repost.isRepost = true
    postsOf(file).push(repost)

    expect(checkCompetitorFile(file, { now: NOW }).ok).toBe(true)
  })

  it('T04 rejects a post without url', () => {
    const file = loadFile()
    delete postsOf(file)[2].url
    postsOf(file)[3].url = 'ftp://example.com/post'

    const result = checkCompetitorFile(file, { now: NOW })

    expect(result.ok).toBe(false)
    expect(fieldsOf(result)).toEqual(expect.arrayContaining(['posts[2].url', 'posts[3].url']))
  })

  it('T05 rejects comments as a list and accepts an integer or null', () => {
    const file = loadFile()
    postsOf(file)[0].comments = [{ author: 'Alguém', text: 'ótimo' }]
    postsOf(file)[1].comments = null

    const result = checkCompetitorFile(file, { now: NOW })

    expect(result.ok).toBe(false)
    expect(fieldsOf(result)).toEqual(['posts[0].comments'])
  })

  it('T12 accepts the competitor example and the app posts example', () => {
    const competitor = checkCompetitorFile(readExample('concorrente-exemplo.json'))
    const appPosts = checkCompetitorFile(readExample('app-posts-exemplo.json'))

    expect(competitor).toEqual({ ok: true, issues: [] })
    expect(appPosts).toEqual({ ok: true, issues: [] })
  })

  it('T12 rejects a format outside the enum and a reading without its six answers', () => {
    const file = loadFile()
    postsOf(file)[0].format = 'story'
    delete (file.reading as JsonRecord).cta

    const result = checkCompetitorFile(file, { now: NOW })

    expect(fieldsOf(result)).toEqual(expect.arrayContaining(['posts[0].format', 'reading.cta']))
  })

  it('T14 rejects people with 11 representatives', () => {
    const file = loadFile()
    const representative = representativesOf(file)[2]
    peopleOf(file).representatives = Array.from({ length: 11 }, () => structuredClone(representative))

    const result = checkCompetitorFile(file, { now: NOW })

    expect(fieldsOf(result)).toContain('people.representatives')
  })

  it('T14 rejects 4 representatives with posts read', () => {
    const file = loadFile()
    const readRepresentative = representativesOf(file)[0]
    peopleOf(file).representatives = Array.from({ length: 4 }, () => structuredClone(readRepresentative))

    const result = checkCompetitorFile(file, { now: NOW })

    expect(result.ok).toBe(false)
    expect(result.issues.map((issue) => issue.message).join(' ')).toContain('at most 3 representatives')
  })

  it('T14 rejects 6 posts for one representative and a post text of 601 characters', () => {
    const file = loadFile()
    const [first, second] = representativesOf(file)
    first.posts = Array.from({ length: 6 }, (_, position) => representativePost(position))
    ;(second.posts as JsonRecord[])[0].text = 'x'.repeat(601)

    const result = checkCompetitorFile(file, { now: NOW })

    expect(fieldsOf(result)).toEqual(
      expect.arrayContaining(['people.representatives[0].posts', 'people.representatives[1].posts[0].text']),
    )
  })

  it('T14 rejects a field that names who commented', () => {
    const file = loadFile()
    representativesOf(file)[0].commenterName = 'Fulana de Tal'
    peopleOf(file).commenterNames = ['Fulana de Tal']
    ;((peopleOf(file).commenters as JsonRecord).byRole as JsonRecord[])[0].names = ['Fulano']

    const result = checkCompetitorFile(file, { now: NOW })

    expect(fieldsOf(result)).toEqual(
      expect.arrayContaining([
        'people.representatives[0].commenterName',
        'people.commenterNames',
        'people.commenters.byRole[0].names',
      ]),
    )
  })

  it('T14 accepts a file without people', () => {
    const file = loadFile()
    delete file.people

    expect(checkCompetitorFile(file, { now: NOW }).ok).toBe(true)
  })

  it('T15 rejects a newsletter with 4 items', () => {
    const file = loadFile()
    const item = newsletterItemOf(file)
    ;(file.newsletter as JsonRecord).items = Array.from({ length: 4 }, () => structuredClone(item))

    expect(fieldsOf(checkCompetitorFile(file, { now: NOW }))).toContain('newsletter.items')
  })

  it('T15 rejects 6 editions and a status outside the enum', () => {
    const file = loadFile()
    const item = newsletterItemOf(file)
    const editions = item.editions as JsonRecord[]
    item.editions = [...editions, structuredClone(editions[0])]
    ;(file.newsletter as JsonRecord).status = 'unknown'

    const result = checkCompetitorFile(file, { now: NOW })

    expect(fieldsOf(result)).toEqual(
      expect.arrayContaining(['newsletter.items[0].editions', 'newsletter.status']),
    )
  })

  it('T15 accepts none and not_seen without items, and an edition without date or url', () => {
    const file = loadFile()
    file.newsletter = { status: 'none' }
    expect(checkCompetitorFile(file, { now: NOW }).ok).toBe(true)

    file.newsletter = { status: 'not_seen', note: 'A seção não abriu.' }
    expect(checkCompetitorFile(file, { now: NOW }).ok).toBe(true)

    const example = loadFile()
    const editions = newsletterItemOf(example).editions as JsonRecord[]
    expect(editions.some((edition) => edition.publishedAt === null)).toBe(true)
    expect(editions.some((edition) => edition.url === null)).toBe(true)
    expect(checkCompetitorFile(example, { now: NOW }).ok).toBe(true)
  })

  it('CB-008 keeps 50 authored posts plus a pinned post and a repost in the full file but refuses them in the app body', () => {
    const file = loadFile()
    const outsideCount = postsOf(file).filter((post) => post.isPinned === true || post.isRepost === true)
    file.posts = [
      ...Array.from({ length: 50 }, (_, position) => authoredPost(position)),
      ...outsideCount,
    ]

    expect(checkCompetitorFile(file, { now: NOW }).ok).toBe(true)

    const appBody = checkCompetitorFile(file, { now: NOW, target: 'app-posts' })
    expect(appBody.ok).toBe(false)
    expect(fieldsOf(appBody)).toEqual(['posts'])
  })

  it('CB-008 accepts exactly 50 entries, pinned posts and reposts included, in the app body', () => {
    const file = loadFile()
    const outsideCount = postsOf(file).filter((post) => post.isPinned === true || post.isRepost === true)
    file.posts = [
      ...Array.from({ length: 50 - outsideCount.length }, (_, position) => authoredPost(position)),
      ...outsideCount,
    ]

    expect(file.posts as unknown[]).toHaveLength(50)
    expect(checkCompetitorFile(file, { now: NOW, target: 'app-posts' }).ok).toBe(true)
  })

  it('CB-010 uses the collectedAt date as reference when no date is given', () => {
    const file = loadFile()
    const authored = authoredPost(3)
    authored.publishedAt = '2026-09-06'
    postsOf(file).push(authored)

    expect(checkCompetitorFile(file).ok).toBe(false)
  })
})
