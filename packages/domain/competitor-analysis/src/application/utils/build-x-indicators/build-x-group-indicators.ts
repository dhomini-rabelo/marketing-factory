import type {
  XAccount,
  XAnalyzedPost,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/analyze-x-account'
import {
  XIndicator,
  XIndicatorNote,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  XMINIMUM_BASE_POSTS,
  XMeasure,
  makeXIndicator,
  measureXMedian,
  measureXShare,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import {
  collectXValueLabels,
  normalizeXValue,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-value-labels'
import {
  XLinkPlacement,
  XPost,
  XStage,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

enum XGroupType {
  OPENING = 'opening',
  FORMAT = 'format',
  CTA_TYPE = 'ctaType',
  THEME = 'theme',
  DURATION = 'duration',
  DESTINATION = 'destination',
}

const SHORT_VIDEO_SECONDS = 30
const MEDIUM_VIDEO_SECONDS = 60
const NO_DESTINATION = 'none'
const ACCOUNT_TYPES = Object.values(XGroupType)
const POOLED_TYPES = ACCOUNT_TYPES.filter((type) => type !== XGroupType.THEME)

type XGroup = {
  path: string
  members: XAnalyzedPost[]
  indicators: XIndicator[]
}

export function buildXAccountGroupIndicators(input: {
  prefix: string
  account: XAccount
  relatedAccounts: XAccount[]
}): XIndicator[] {
  const { prefix, account, relatedAccounts } = input
  const groups = ACCOUNT_TYPES.flatMap((type) =>
    buildGroups({ prefix, type, accounts: [account], relatedAccounts }),
  )

  return [
    ...groups.flatMap((group) => [
      ...group.indicators,
      makeXIndicator({
        key: `${group.path}/medianInteractions`,
        unit: XIndicatorUnit.COUNT,
        measure: measureXMedian(group.members.map((member) => member.indicator.interactions)),
        isAboutPosts: true,
      }),
      makeXIndicator({
        key: `${group.path}/yield`,
        unit: XIndicatorUnit.RATIO,
        measure: measureAccountYield(account, group.members),
        isAboutPosts: true,
      }),
    ]),
    ...buildPlacementIndicators(input),
  ]
}

export function buildXPooledGroupIndicators(input: {
  prefix: string
  accounts: XAccount[]
  relatedAccounts: XAccount[]
}): XIndicator[] {
  const groups = POOLED_TYPES.flatMap((type) => buildGroups({ ...input, type }))

  return groups.flatMap((group) => [
    ...group.indicators,
    makeXIndicator({
      key: `${group.path}/yield`,
      unit: XIndicatorUnit.RATIO,
      measure: measurePooledYield(group.members),
      isAboutPosts: true,
    }),
  ])
}

function buildGroups(input: {
  prefix: string
  type: XGroupType
  accounts: XAccount[]
  relatedAccounts: XAccount[]
}): XGroup[] {
  const { type, accounts } = input
  const occurring = collectXValueLabels(
    input.relatedAccounts.flatMap((account) =>
      [...account.base, ...account.posts.filter((item) => item.indicator.amongStrongest)].flatMap(
        (item) => classifyPost(account, item.post, type) ?? [],
      ),
    ),
  )
  const classify = (posts: (account: XAccount) => XAnalyzedPost[]) =>
    accounts.flatMap((account) =>
      posts(account).flatMap((item) => {
        const values = classifyPost(account, item.post, type)

        return values ? [{ item, values: values.map(normalizeXValue) }] : []
      }),
    )
  const base = classify((account) => account.base)
  const strongest = classify((account) =>
    account.posts.filter((item) => item.indicator.amongStrongest),
  )
  const isRecentRead = accounts.some(
    (account) => account.data.stages[XStage.RECENT] !== XStageStatus.NOT_STARTED,
  )

  return [...occurring].map(([normalized, label]) => {
    const path = `${input.prefix}/group/${type}/${encodeURIComponent(label)}`
    const members = base.filter((entry) => entry.values.includes(normalized)).map(({ item }) => item)
    const strongestCount = strongest.filter((entry) => entry.values.includes(normalized)).length

    return {
      path,
      members,
      indicators: [
        makeXIndicator({
          key: `${path}/posts`,
          unit: XIndicatorUnit.COUNT,
          measure: { value: isRecentRead ? members.length : null, sample: base.length },
        }),
        makeXIndicator({
          key: `${path}/share`,
          unit: XIndicatorUnit.PERCENT,
          measure: measureXShare(members.length, base.length),
          isAboutPosts: true,
        }),
        makeXIndicator({
          key: `${path}/bookmarks`,
          unit: XIndicatorUnit.COUNT,
          measure: measureXMedian(members.map((member) => member.post.metrics.bookmarks)),
          isAboutPosts: true,
        }),
        makeXIndicator({
          key: `${path}/bestPresence`,
          unit: XIndicatorUnit.PERCENT,
          measure: measureXShare(strongestCount, strongest.length),
          isAboutPosts: true,
        }),
      ],
    }
  })
}

function classifyPost(account: XAccount, post: XPost, type: XGroupType): string[] | null {
  const classifiers: Record<XGroupType, () => string[] | null> = {
    [XGroupType.OPENING]: () => [post.opening],
    [XGroupType.FORMAT]: () => [post.format],
    [XGroupType.CTA_TYPE]: () => [post.ctaType],
    [XGroupType.THEME]: () => classifyTheme(account, post),
    [XGroupType.DURATION]: () => classifyDuration(post),
    [XGroupType.DESTINATION]: () => classifyDestination(post),
  }

  return classifiers[type]()
}

function classifyTheme(account: XAccount, post: XPost): string[] | null {
  if (post.theme === null) {
    return null
  }

  const normalized = normalizeXValue(post.theme)
  const theme = account.data.themes.find((item) => normalizeXValue(item.name) === normalized)

  return [theme?.name.trim() ?? post.theme]
}

function classifyDuration(post: XPost): string[] | null {
  const seconds = post.videoDurationSeconds

  if (seconds === null) {
    return null
  }

  if (seconds <= SHORT_VIDEO_SECONDS) {
    return ['up_to_30']
  }

  return [seconds <= MEDIUM_VIDEO_SECONDS ? '31_to_60' : 'over_60']
}

function classifyDestination(post: XPost): string[] | null {
  const links = post.links.filter((link) => link.placement === XLinkPlacement.POST)

  if (links.length === 0) {
    return [NO_DESTINATION]
  }

  const destinations = new Set(links.flatMap((link) => link.destination ?? []))

  return destinations.size > 0 ? [...destinations] : null
}

function measureAccountYield(account: XAccount, members: XAnalyzedPost[]): XMeasure {
  const group = measureXMedian(members.map((member) => member.indicator.interactions))
  const { value: reference, sample: referenceSample } = account.medianInteractions

  if (!reference || referenceSample < XMINIMUM_BASE_POSTS) {
    return { value: null, sample: group.sample }
  }

  return { ...group, value: group.value === null ? null : group.value / reference }
}

function measurePooledYield(members: XAnalyzedPost[]): XMeasure {
  const measure = measureXMedian(members.map((member) => member.indicator.multiple))
  const isHidden =
    members.length > 0 && members.every((member) => member.indicator.interactions === null)

  return {
    ...measure,
    missingNote: isHidden ? XIndicatorNote.NOT_SHOWN : XIndicatorNote.NOT_CALCULATED,
  }
}

function buildPlacementIndicators(input: {
  prefix: string
  account: XAccount
  relatedAccounts: XAccount[]
}): XIndicator[] {
  const listOpened = (account: XAccount) =>
    account.posts.filter(({ post }) => post.opened && !post.isRepost)
  const hasPlacement = (item: XAnalyzedPost, placement: XLinkPlacement) =>
    item.post.links.some((link) => link.placement === placement)
  const opened = listOpened(input.account)

  return Object.values(XLinkPlacement)
    .filter((placement) =>
      input.relatedAccounts.some((account) =>
        listOpened(account).some((item) => hasPlacement(item, placement)),
      ),
    )
    .map((placement) =>
      makeXIndicator({
        key: `${input.prefix}/group/placement/${placement}/posts`,
        unit: XIndicatorUnit.COUNT,
        measure: {
          value: opened.filter((item) => hasPlacement(item, placement)).length,
          sample: opened.length,
        },
      }),
    )
}
