import {
  XAccount,
  countXInteractions,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/analyze-x-account'
import { measureXMedianViews } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-account-indicators'
import {
  XIndicator,
  XIndicatorNote,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  XMeasure,
  countXDays,
  makeXIndicator,
  measureXMedian,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import {
  XPersonPostAbout,
  XPersonPostSource,
  XRepresentative,
  XStage,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const WEEK_DAYS = 7
const MINIMUM_COMPARED_POSTS = 8

export function buildXPeopleIndicators(prefix: string, account: XAccount): XIndicator[] {
  const { representatives, stages } = account.data
  const wasRead = stages[XStage.PEOPLE] === XStageStatus.DONE
  const active = representatives.filter((person) => listRecentPosts(person).length > 0)

  return [
    makeXIndicator({
      key: `${prefix}/people/active`,
      unit: XIndicatorUnit.COUNT,
      measure: { value: wasRead ? active.length : null, sample: representatives.length },
    }),
    ...representatives.flatMap((person) =>
      buildPersonIndicators({
        prefix: `${prefix}/people/${encodeURIComponent(person.handle)}`,
        account,
        person,
        wasRead,
      }),
    ),
  ]
}

function listRecentPosts({ posts }: XRepresentative): XRepresentative['posts'] {
  return posts.filter((post) => post.source === XPersonPostSource.RECENT)
}

function buildPersonIndicators(input: {
  prefix: string
  account: XAccount
  person: XRepresentative
  wasRead: boolean
}): XIndicator[] {
  const { prefix, account, person, wasRead } = input
  const posts = listRecentPosts(person)
  const interactions = measureXMedian(posts.map((post) => countXInteractions(post.metrics)))
  const views = measureXMedian(posts.map((post) => post.metrics.views))

  return [
    ...Object.values(XPersonPostAbout).map((about) =>
      makeXIndicator({
        key: `${prefix}/about/${about}`,
        unit: XIndicatorUnit.COUNT,
        measure: {
          value: wasRead ? posts.filter((post) => post.about === about).length : null,
          sample: posts.length,
        },
      }),
    ),
    makeXIndicator({
      key: `${prefix}/postsPerWeek`,
      unit: XIndicatorUnit.PER_WEEK,
      measure: measurePostsPerWeek(person),
      isAboutPosts: true,
    }),
    makeXIndicator({
      key: `${prefix}/medianInteractions`,
      unit: XIndicatorUnit.COUNT,
      measure: interactions,
      isAboutPosts: true,
    }),
    makeXIndicator({
      key: `${prefix}/medianViews`,
      unit: XIndicatorUnit.COUNT,
      measure: views,
      isAboutPosts: true,
    }),
    makeXIndicator({
      key: `${prefix}/versusBrand/views`,
      unit: XIndicatorUnit.RATIO,
      measure: compareWithBrand(views, measureXMedianViews(account)),
    }),
    makeXIndicator({
      key: `${prefix}/versusBrand/interactions`,
      unit: XIndicatorUnit.RATIO,
      measure: compareWithBrand(interactions, account.medianInteractions),
    }),
  ]
}

function measurePostsPerWeek({ reading }: XRepresentative): XMeasure {
  if (!reading) {
    return { value: null, sample: 0 }
  }

  const daysRead = countXDays(reading.start, reading.end) + 1

  return {
    value: reading.isContinuous ? (reading.originalsRead * WEEK_DAYS) / daysRead : null,
    sample: reading.originalsRead,
  }
}

function compareWithBrand(person: XMeasure, brand: XMeasure): XMeasure {
  const sample = Math.min(person.sample, brand.sample)

  if (person.value === null || brand.value === null || sample < MINIMUM_COMPARED_POSTS) {
    return { value: null, sample, missingNote: XIndicatorNote.FEW_POSTS }
  }

  return { value: brand.value === 0 ? null : person.value / brand.value, sample }
}
