import { describe, expect, it } from 'vitest'
import {
  InstagramAccountType,
  InstagramFormat,
  InstagramLanguage,
  InstagramTimesNormalReason,
  InstagramTopic,
} from '@/api/models/instagram'
import {
  EMPTY_FILTERS,
  filterPosts,
  hasSortValue,
  INITIAL_SELECTION,
  isSelectionChanged,
  listFilterFields,
  type PostFilters,
  sortPosts,
  UNMEASURED,
} from '../post-filters'
import { buildInstagramPost } from './instagram-factory'

const views = (value: number | null) => ({ value, readAt: null, reason: null })

const recent = buildInstagramPost({
  code: 'recent',
  publishedAt: '2026-12-10T12:00:00.000Z',
  publicPageViews: views(100),
  viewsPerFollower: 9,
  timesNormal: 2,
})
const old = buildInstagramPost({
  code: 'old',
  language: InstagramLanguage.ENGLISH,
  format: InstagramFormat.PHOTO,
  topics: [InstagramTopic.SALES],
  publishedAt: '2025-01-01T12:00:00.000Z',
  publicPageViews: views(5000),
  viewsPerFollower: 1,
  timesNormal: 8,
})
const divergent = buildInstagramPost({
  code: 'divergent',
  language: null,
  publishedAt: '2026-10-01T12:00:00.000Z',
  publicPageViews: views(900),
  viewsPerFollower: null,
  timesNormal: null,
  timesNormalReason: InstagramTimesNormalReason.VIEWS_DIVERGE,
})
const unmeasured = buildInstagramPost({
  code: 'unmeasured',
  publishedAt: '2026-11-01T12:00:00.000Z',
  publicPageViews: views(null),
  viewsPerFollower: null,
  timesNormal: null,
})
const posts = [unmeasured, recent, divergent, old]

const codes = (list: typeof posts) => list.map((post) => post.code)

const filter = (filters: Partial<PostFilters>) =>
  codes(filterPosts({ posts, filters: { ...EMPTY_FILTERS, ...filters } }))

describe('instagram post order', () => {
  it('orders by the chosen number and leaves posts without it at the end', () => {
    expect(codes(sortPosts(posts, 'views'))).toEqual(['old', 'divergent', 'recent', 'unmeasured'])
    expect(codes(sortPosts(posts, 'viewsPerFollower'))).toEqual([
      'recent',
      'old',
      'divergent',
      'unmeasured',
    ])
    expect(codes(sortPosts(posts, 'timesNormal'))).toEqual([
      'old',
      'recent',
      'divergent',
      'unmeasured',
    ])
    expect(codes(sortPosts(posts, 'date'))).toEqual(['recent', 'unmeasured', 'divergent', 'old'])
  })

  it('does not count a divergent post as having times the normal', () => {
    expect(hasSortValue(divergent, 'timesNormal')).toBe(false)
    expect(hasSortValue(recent, 'timesNormal')).toBe(true)
  })
})

describe('instagram post filters', () => {
  it('filters by topic, language and format', () => {
    expect(filter({ topic: InstagramTopic.SALES })).toEqual(['old'])
    expect(filter({ language: InstagramLanguage.ENGLISH })).toEqual(['old'])
    expect(filter({ language: UNMEASURED })).toEqual(['divergent'])
    expect(filter({ format: InstagramFormat.PHOTO })).toEqual(['old'])
  })

  it('counts the period back from the latest reading', () => {
    expect(filter({ period: '30' })).toEqual(['recent'])
    expect(filter({ period: '90' })).toEqual(['unmeasured', 'recent', 'divergent'])

    const readLongAgo = buildInstagramPost({
      publishedAt: '2020-03-01T12:00:00.000Z',
      readAt: '2020-03-10T12:00:00.000Z',
    })

    expect(
      filterPosts({ posts: [readLongAgo], filters: { ...EMPTY_FILTERS, period: '30' } }),
    ).toEqual([readLongAgo])
  })

  it('keeps only the chosen codes without moving the reference date of the period', () => {
    const chosen = (filters: Partial<PostFilters>) =>
      codes(
        filterPosts({
          posts,
          filters: { ...EMPTY_FILTERS, ...filters },
          postCodes: ['old', 'divergent'],
        }),
      )

    expect(chosen({})).toEqual(['divergent', 'old'])
    expect(chosen({ period: '30' })).toEqual([])
    expect(isSelectionChanged({ ...INITIAL_SELECTION, postCodes: [] })).toBe(true)
    expect(isSelectionChanged(INITIAL_SELECTION)).toBe(false)
  })

  it('treats an empty opening type as not measured', () => {
    const blank = buildInstagramPost({
      claudeReading: { ...recent.claudeReading, openingType: '' },
    })

    expect(listFilterFields([blank]).map((field) => field.key)).not.toContain('openingType')
    expect(
      filterPosts({ posts: [blank], filters: { ...EMPTY_FILTERS, openingType: UNMEASURED } }),
    ).toEqual([blank])
  })

  it('hides a field with no value read and offers the empty value last', () => {
    const fields = listFilterFields(posts)

    expect(fields.map((field) => field.key)).toEqual(['topic', 'language', 'format', 'period'])
    expect(fields[1].options.map((option) => option.label)).toEqual([
      'inglês',
      'português',
      'não medido',
    ])
  })

  it('shows account type and opening type once some post has them', () => {
    const read = buildInstagramPost({
      accountType: InstagramAccountType.CREATOR,
      claudeReading: { ...recent.claudeReading, openingType: 'pergunta' },
    })
    const fields = listFilterFields([read])

    expect(fields.find((field) => field.key === 'accountType')?.options).toEqual([
      { value: 'creator', label: 'criador' },
    ])
    expect(fields.find((field) => field.key === 'openingType')?.options).toEqual([
      { value: 'pergunta', label: 'pergunta' },
    ])
  })
})
