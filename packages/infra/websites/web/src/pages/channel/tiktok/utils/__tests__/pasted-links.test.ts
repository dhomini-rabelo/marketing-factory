import { describe, expect, it } from 'vitest'
import { TiktokPageSource, type TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import { listBrandReadings } from '@/pages/channel/tiktok/utils/brand-readings'
import type { PostingRhythm } from '@/pages/channel/tiktok/utils/posting-rhythm'
import { countWeekdays } from '@/pages/channel/tiktok/utils/weekday-counts'
import { countWeeklyPosts } from '@/pages/channel/tiktok/utils/weekly-timeline'

const NOT_IN_THE_LINK = { missing: 'O link colado não traz esse dado' }

function toPastedLinks(study: TiktokPagesStudy): TiktokPagesStudy {
  return {
    ...study,
    pages: study.pages.map(({ item, readAt }) => ({
      item,
      readAt,
      source: TiktokPageSource.PASTED_LINKS,
    })),
    posts: study.posts.map((post) => ({
      ...post,
      caption: NOT_IN_THE_LINK,
      hashtags: [],
      theme: NOT_IN_THE_LINK,
      format: NOT_IN_THE_LINK,
      hook: NOT_IN_THE_LINK,
      language: NOT_IN_THE_LINK,
    })),
  }
}

function withoutVideoTotals(study: TiktokPagesStudy): TiktokPagesStudy {
  return {
    ...study,
    profiles: study.profiles.map((profile) => ({ ...profile, videoTotal: undefined })),
  }
}

function listMeasuredBrands(study: TiktokPagesStudy) {
  return listBrandReadings(study, []).flatMap(({ brand, measured }) =>
    measured === null ? [] : [{ brand, ...measured }],
  )
}

function readRhythmNumbers({ lastPost, ...rhythm }: PostingRhythm) {
  return {
    ...rhythm,
    lastPost: lastPost && {
      videoId: lastPost.post.videoId,
      publishedAt: lastPost.publishedAt,
      day: lastPost.day,
    },
  }
}

function readBrandNumbers(study: TiktokPagesStudy) {
  return listMeasuredBrands(study).map(({ brand, reading, rhythm, comparison }) => ({
    brand,
    rhythm: readRhythmNumbers(rhythm),
    comparison,
    weeklyPosts: countWeeklyPosts(reading),
    weekdays: countWeekdays(reading),
  }))
}

function readOtter(study: TiktokPagesStudy) {
  const otter = listMeasuredBrands(study).find(({ brand }) => brand === 'Otter')

  if (otter === undefined) throw new Error('Otter was not measured')

  return otter.reading
}

describe('pasted links', () => {
  it('gives the five accounts the same numbers as the saved file with the same videos', () => {
    const fromFile = makeMeasuredPages()

    const pastedNumbers = readBrandNumbers(toPastedLinks(fromFile))

    expect(pastedNumbers.map(({ brand }) => brand)).toEqual([
      'tl;dv',
      'Otter',
      'MeetGeek',
      'Tactiq',
      'Fireflies',
    ])
    expect(pastedNumbers).toEqual(readBrandNumbers(fromFile))
  })

  it('does not take a profile as read whole without the video total', () => {
    const pasted = toPastedLinks(makeMeasuredPages())

    const withTotal = readOtter(pasted)
    const withoutTotal = readOtter(withoutVideoTotals(pasted))

    expect(withTotal.isWholeProfileRead).toBe(true)
    expect(withoutTotal.isWholeProfileRead).toBe(false)
  })
})
