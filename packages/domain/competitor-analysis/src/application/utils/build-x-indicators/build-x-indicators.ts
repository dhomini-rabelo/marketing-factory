import {
  XAccount,
  analyzeXAccount,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/analyze-x-account'
import { buildXAccountIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-account-indicators'
import { buildXBaselineIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-baseline-indicators'
import { buildXCreatorApproachIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-creator-indicators'
import {
  buildXAccountGroupIndicators,
  buildXPooledGroupIndicators,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-group-indicators'
import { buildXMentionIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-mention-indicators'
import { buildXPeopleIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-people-indicators'
import { buildXSignalIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-signal-indicators'
import {
  XIndicator,
  XIndicatorUnit,
  XIndicatorsReading,
  XMentionIndicator,
  XPostIndicator,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  XValueLabels,
  collectXValueLabels,
  normalizeXValue,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-value-labels'
import { getXMentionGroup } from '@domain/competitor-analysis/application/utils/get-x-mention-group'
import { listXSignalTopics } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'
import { orderXCompetitors } from '@domain/competitor-analysis/application/utils/order-x-competitors'
import {
  XCollectionStatus,
  XSignal,
  XSignalKind,
  XStage,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import type { XExpectedCompetitor } from '@domain/competitor-analysis/enterprise/entities/x-round'
import {
  XCategoryDocument,
  XCreatorsDocument,
  XRoundDocumentKind,
  XVideoApproach,
  findXRoundDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const VOLUME_KEY_PATTERN = /^(competitor\/[^/]+|all|category|creators)\/(signals|mentions|people)\//
const ANY_UNIT_VOLUME_KEY_PATTERN = /^competitor\/[^/]+\/(mentions|people)\//

type XAnalyzedRound = {
  accounts: XAccount[]
  creators: XCreatorsDocument | null
  category: XCategoryDocument | null
}

type XSection =
  | { scope: 'competitor'; normalizedName: string; indicators: XIndicator[] }
  | { scope: 'all' | 'category' | 'creators'; indicators: XIndicator[] }

export type XIndicators = {
  indicators: XIndicator[]
  posts: XPostIndicator[]
  mentions: XMentionIndicator[]
}

export function buildXIndicators(
  input: XIndicatorsReading & {
    expectedCompetitors: XExpectedCompetitor[]
    previous?: XIndicatorsReading | null
  },
): XIndicators {
  const current = analyzeRound(input, input.expectedCompetitors)
  const previous = input.previous
    ? analyzeRound(input.previous, listPreviousExpected(input.expectedCompetitors, input.previous))
    : null
  const topics = collectXValueLabels(listXSignalTopics(input))
  const sections = buildSections({ target: current, current, previous, topics })
  const previousValues = new Map(
    previous
      ? buildSections({ target: previous, current, previous, topics })
          .flatMap((section) => section.indicators)
          .map((indicator) => [indicator.key, indicator.value])
      : [],
  )

  return {
    indicators: sections.flatMap((section) => {
      const isComparable = previous !== null && isSameReading(section, current, previous)

      return section.indicators.map((indicator) => ({
        ...indicator,
        previous:
          isComparable && !isVolume(indicator) ? (previousValues.get(indicator.key) ?? null) : null,
      }))
    }),
    posts: current.accounts.flatMap((account) => account.posts.map((item) => item.indicator)),
    mentions: current.accounts.flatMap(listMentionGroups),
  }
}

function analyzeRound(
  reading: XIndicatorsReading,
  expectedCompetitors: XExpectedCompetitor[],
): XAnalyzedRound {
  return {
    accounts: orderXCompetitors(expectedCompetitors, reading.competitors).map((competitor) => {
      const expected = expectedCompetitors.find(
        (item) => item.normalizedName === competitor.props.normalizedName,
      )

      return analyzeXAccount(competitor, expected?.name ?? competitor.props.name)
    }),
    creators:
      findXRoundDocument(reading.documents, XRoundDocumentKind.CREATORS)?.data ?? null,
    category:
      findXRoundDocument(reading.documents, XRoundDocumentKind.CATEGORY)?.data ?? null,
  }
}

function listMentionGroups({ name, data }: XAccount): XMentionIndicator[] {
  return data.mentions.map((mention) => ({
    competitor: name,
    url: mention.url,
    group: getXMentionGroup(mention, data.signals),
  }))
}

function listPreviousExpected(
  expectedCompetitors: XExpectedCompetitor[],
  previous: XIndicatorsReading,
): XExpectedCompetitor[] {
  const dropped = previous.competitors.filter((competitor) =>
    expectedCompetitors.every(
      (expected) => expected.normalizedName !== competitor.props.normalizedName,
    ),
  )

  return [
    ...expectedCompetitors,
    ...dropped.map(({ props }) => ({ name: props.name, normalizedName: props.normalizedName })),
  ]
}

function buildSections(input: {
  target: XAnalyzedRound
  current: XAnalyzedRound
  previous: XAnalyzedRound | null
  topics: XValueLabels
}): XSection[] {
  const { target, current, previous, topics } = input
  const relatedAccounts = [...current.accounts, ...(previous?.accounts ?? [])]
  const competitorSections: XSection[] = target.accounts.map((account) => {
    const prefix = `competitor/${encodeURIComponent(account.name)}`
    const sameAccounts = relatedAccounts.filter(
      (item) => item.normalizedName === account.normalizedName,
    )

    return {
      scope: 'competitor',
      normalizedName: account.normalizedName,
      indicators: [
        ...buildXAccountIndicators(prefix, account, sameAccounts),
        ...buildXAccountGroupIndicators({ prefix, account, relatedAccounts: sameAccounts }),
        ...buildXSignalIndicators({
          prefix,
          signals: account.data.signals,
          topics,
          kinds: Object.values(XSignalKind),
          withReplyRate: true,
          wasRead: hasReadXSignals(account),
        }),
        ...buildXMentionIndicators(prefix, account),
        ...buildXPeopleIndicators(prefix, account),
      ],
    }
  })

  return [
    ...competitorSections,
    { scope: 'all', indicators: buildPooledIndicators(target, relatedAccounts, topics) },
    { scope: 'category', indicators: buildCategoryIndicators(target, current, topics) },
    { scope: 'creators', indicators: buildCreatorsIndicators(target, current, topics) },
  ]
}

function buildPooledIndicators(
  target: XAnalyzedRound,
  relatedAccounts: XAccount[],
  topics: XValueLabels,
): XIndicator[] {
  if (target.accounts.length === 0) {
    return []
  }

  return [
    ...buildXPooledGroupIndicators({
      prefix: 'all',
      accounts: target.accounts,
      relatedAccounts,
    }),
    ...buildXSignalIndicators({
      prefix: 'all',
      signals: target.accounts.flatMap((account) => account.data.signals),
      topics,
      kinds: Object.values(XSignalKind),
      withReplyRate: true,
      wasRead: target.accounts.some(hasReadXSignals),
    }),
    ...buildXBaselineIndicators(target.accounts),
  ]
}

function hasReadXSignals({ data }: XAccount): boolean {
  return (
    data.signals.length > 0 ||
    [XStage.CONVERSATIONS, XStage.MENTIONS].some(
      (stage) => data.stages[stage] !== XStageStatus.NOT_STARTED,
    )
  )
}

function buildCategoryIndicators(
  target: XAnalyzedRound,
  current: XAnalyzedRound,
  topics: XValueLabels,
): XIndicator[] {
  if (!target.category) {
    return []
  }

  return buildDocumentSignalIndicators({
    prefix: 'category',
    signals: target.category.signals,
    occurring: current.category?.signals ?? [],
    topics,
  })
}

function buildCreatorsIndicators(
  target: XAnalyzedRound,
  current: XAnalyzedRound,
  topics: XValueLabels,
): XIndicator[] {
  if (!target.creators) {
    return []
  }

  const videos = current.creators?.creators.flatMap((creator) => creator.videos) ?? []

  return [
    ...buildDocumentSignalIndicators({
      prefix: 'creators',
      signals: target.creators.signals,
      occurring: current.creators?.signals ?? [],
      topics,
    }),
    ...buildXCreatorApproachIndicators({
      document: target.creators,
      approaches: Object.values(XVideoApproach).filter((approach) =>
        videos.some((video) => video.approach === approach),
      ),
    }),
  ]
}

function buildDocumentSignalIndicators(input: {
  prefix: string
  signals: XSignal[]
  occurring: XSignal[]
  topics: XValueLabels
}): XIndicator[] {
  const occurringTopics = new Set(input.occurring.map((signal) => normalizeXValue(signal.topic)))

  return buildXSignalIndicators({
    prefix: input.prefix,
    signals: input.signals,
    topics: new Map([...input.topics].filter(([topic]) => occurringTopics.has(topic))),
    kinds: Object.values(XSignalKind).filter((kind) =>
      input.occurring.some((signal) => signal.kind === kind),
    ),
  })
}

function isSameReading(
  section: XSection,
  current: XAnalyzedRound,
  previous: XAnalyzedRound,
): boolean {
  if (section.scope === 'category' || section.scope === 'creators') {
    return [current[section.scope], previous[section.scope]].every(
      (document) => document?.status === XCollectionStatus.COMPLETE,
    )
  }

  const isComplete = (account: XAccount | undefined) =>
    account?.data.status === XCollectionStatus.COMPLETE
  const findAccount = (round: XAnalyzedRound, normalizedName: string) =>
    round.accounts.find((account) => account.normalizedName === normalizedName)

  if (section.scope === 'competitor') {
    return [current, previous].every((round) =>
      isComplete(findAccount(round, section.normalizedName)),
    )
  }

  return (
    current.accounts.length === previous.accounts.length &&
    current.accounts.every(
      (account) =>
        isComplete(account) && isComplete(findAccount(previous, account.normalizedName)),
    )
  )
}

function isVolume(indicator: XIndicator): boolean {
  return (
    ANY_UNIT_VOLUME_KEY_PATTERN.test(indicator.key) ||
    (indicator.unit === XIndicatorUnit.COUNT && VOLUME_KEY_PATTERN.test(indicator.key))
  )
}
