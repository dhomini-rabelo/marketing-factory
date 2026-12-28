import { describe, expect, it } from 'vitest'
import {
  averageReactions,
  countEngagement,
  countOpenedProfiles,
  describeRepresentatives,
  describeTopRole,
  hasCommentersSample,
  isSmallSample,
  listEngagedPosts,
  rankRoles,
  sortRepresentatives,
  totalsBySeniority,
} from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { buildPeople, buildRepresentative } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'

const ENGAGEMENT_SAMPLE = [
  { postUrl: 'post-a', kind: 'reaction' as const },
  { postUrl: 'post-a', kind: 'reaction' as const },
  { postUrl: 'post-b', kind: 'reaction' as const },
  { postUrl: 'post-b', kind: 'comment' as const },
]

describe('linkedin people calculations', () => {
  it('gives the share over the comments read, with the unknown role as its own level', () => {
    const people = buildPeople()
    const roles = rankRoles(people)
    const totals = totalsBySeniority(people)

    expect(roles[0]).toMatchObject({ role: 'Analista de insights', comments: 34, share: 0.17 })
    expect(roles.find((item) => item.role === 'CEO ou fundador(a)')?.share).toBeCloseTo(0.06)
    expect(totals.find((item) => item.seniority === 'manager')).toMatchObject({ comments: 36, share: 0.18 })
    expect(totals.find((item) => item.seniority === 'unknown')).toMatchObject({ comments: 20, share: 0.1 })
  })

  it('treats a sample below 20 comments as small and 20 as enough', () => {
    expect(isSmallSample(buildPeople({ sample: { postsRead: 3, commentsRead: 19, reactionsListRead: true } }))).toBe(true)
    expect(isSmallSample(buildPeople({ sample: { postsRead: 3, commentsRead: 20, reactionsListRead: true } }))).toBe(false)
  })

  it('has no commenters sample without commenters or without comments read', () => {
    expect(hasCommentersSample(buildPeople())).toBe(true)
    expect(hasCommentersSample(buildPeople({ commenters: null }))).toBe(false)
    expect(hasCommentersSample(buildPeople({ sample: { postsRead: 3, commentsRead: 0, reactionsListRead: true } }))).toBe(false)
  })

  it('ranks no role and totals no level without commenters', () => {
    const people = buildPeople({ commenters: null })

    expect(rankRoles(people)).toEqual([])
    expect(totalsBySeniority(people)).toEqual([])
  })

  it('puts the C-level first and breaks a tie by most engagements', () => {
    const specialist = buildRepresentative({ name: 'Ana', seniority: 'specialist', engagement: ENGAGEMENT_SAMPLE })
    const manager = buildRepresentative({ name: 'Bia', seniority: 'manager', engagement: ENGAGEMENT_SAMPLE.slice(0, 1) })
    const busyManager = buildRepresentative({ name: 'Caio', seniority: 'manager', engagement: ENGAGEMENT_SAMPLE })
    const cLevel = buildRepresentative({ name: 'Dani', seniority: 'c-level', engagement: [] })

    const names = sortRepresentatives([specialist, manager, busyManager, cLevel]).map((item) => item.name)

    expect(names).toEqual(['Dani', 'Caio', 'Bia', 'Ana'])
  })

  it('counts distinct posts per engagement kind', () => {
    const counts = countEngagement(buildRepresentative({ engagement: ENGAGEMENT_SAMPLE }))

    expect(counts).toEqual({ reaction: 2, comment: 1, repost: 0 })
  })

  it('counts opened profiles ignoring the ones not read', () => {
    const people = buildPeople({
      representatives: [
        buildRepresentative({ name: 'Ana', postsStatus: 'read' }),
        buildRepresentative({ name: 'Bia', postsStatus: 'not_visible' }),
        buildRepresentative({ name: 'Caio', postsStatus: 'none_in_window' }),
        buildRepresentative({ name: 'Dani', postsStatus: 'not_read' }),
      ],
    })

    expect(countOpenedProfiles(people)).toBe(3)
  })

  it('leaves null reactions out of the average and returns null when all are null', () => {
    const [post] = buildRepresentative().posts

    expect(averageReactions([{ ...post, reactions: 100 }, { ...post, reactions: null }, { ...post, reactions: 201 }])).toBe(151)
    expect(averageReactions([{ ...post, reactions: null }])).toBeNull()
  })

  it('describes the top role and the representatives for the overview', () => {
    const small = buildPeople({ sample: { postsRead: 3, commentsRead: 12, reactionsListRead: true } })

    expect(describeTopRole(buildPeople())).toBe('Analista de insights (34 comentários)')
    expect(describeTopRole(small)).toBe('Analista de insights (34 comentários) (amostra pequena)')
    expect(describeTopRole(buildPeople({ commenters: null }))).toBe('não aparece')
    expect(describeRepresentatives(buildPeople())).toBe('1 (Marina Teixeira, C-level)')
    expect(describeRepresentatives(buildPeople({ representatives: [] }))).toBe('nenhum representante apareceu na amostra')
    expect(describeRepresentatives(buildPeople({ commenters: null }))).toBe('não aparece')
  })

  it('lists each engaged post once, with its kinds in the standard order', () => {
    const representative = buildRepresentative({
      engagement: [
        { postUrl: 'post-a', kind: 'comment' },
        { postUrl: 'post-a', kind: 'reaction' },
        { postUrl: 'post-b', kind: 'reaction' },
      ],
    })

    expect(listEngagedPosts(representative)).toEqual([
      { url: 'post-a', kinds: ['reaction', 'comment'] },
      { url: 'post-b', kinds: ['reaction'] },
    ])
    expect(listEngagedPosts(buildRepresentative({ engagement: [] }))).toEqual([])
  })
})
