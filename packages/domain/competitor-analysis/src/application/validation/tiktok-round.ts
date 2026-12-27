import {
  TiktokRoundRejectedError,
  TiktokRoundRule,
} from '@domain/competitor-analysis/application/errors/tiktok-round-rejected-error'
import { checkTiktokPages } from '@domain/competitor-analysis/application/validation/tiktok-pages'
import { findUnconfirmedAccount } from '@domain/competitor-analysis/application/validation/tiktok-unconfirmed-accounts'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  TiktokAnnotationEvidence,
  TiktokCertainty,
  TiktokConclusion,
  TiktokEvidence,
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokPost,
  TiktokRoundData,
  TiktokVideoGroup,
  TiktokWebEvidence,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { getTiktokRoundScript } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-script'
import { readTiktokVideoNumber } from '@domain/competitor-analysis/enterprise/entities/tiktok-video-number'
import type { FieldIssue } from '@domain/projects'

const MAX_PAGES = 110
const MAX_PAGES_PER_COMPETITOR = 9
const MAX_SEARCHES = 84
const MAX_ADS_PER_BRAND = 3
const MAX_CROSS_READING_ROWS_PER_MARKET = 8
const MAX_CREATORS_PER_MARKET: Record<TiktokMarket, number> = {
  [TiktokMarket.BRAZIL]: 8,
  [TiktokMarket.ABROAD]: 4,
}
const MIN_CONCLUSION_SOURCES = 2

type LocatedEvidence = { field: string; evidence: TiktokWebEvidence | TiktokAnnotationEvidence }

type LocatedWebEvidence = { field: string; evidence: TiktokWebEvidence }

type GroupedItem = { field: string; group: string; label: string; maxItems: number }

type Reference = { field: string; id: string; knownIds: Set<string> }

type ConclusionInRound = { data: TiktokRoundData; conclusion: TiktokConclusion; index: number }

export function validateTiktokRound(data: TiktokRoundData): void {
  const issues = [
    ...checkQueryRange(data),
    ...checkQueryNumbers(data),
    ...checkTiktokPages(data),
    ...checkDuplicatedIds(data),
    ...checkInspirationIds(data),
    ...checkPagesLimit(data),
    ...checkCompetitorPagesLimit(data),
    ...checkSearchesLimit(data),
    ...checkListedPages(data),
    ...checkAdsLimit(data),
    ...checkCompetitorAdsLimit(data),
    ...checkCreatorsLimit(data),
    ...checkCrossReadingLimit(data),
    ...checkConfirmedCreators(data),
    ...checkOpenedStudies(data),
    ...data.summary.conclusions.flatMap(checkConclusionSupport),
    ...checkUnconfirmedConclusions(data),
    ...data.summary.conclusions.flatMap(checkConclusionExamples),
    ...checkReferences(data),
    ...checkInspirations(data),
    ...checkFormatTitles(data),
    ...checkTestFormats(data),
  ]

  if (issues.length > 0) {
    throw new TiktokRoundRejectedError(issues)
  }
}

function checkQueryRange(data: TiktokRoundData): FieldIssue[] {
  const { queryTotal } = getTiktokRoundScript(data)
  const reportedQueries = data.queries.map((query, index) => ({
    field: `queries[${index}].number`,
    number: query.number,
  }))
  const annotatedQueries = listEvidences(data, '').flatMap(({ field, evidence }) =>
    evidence.origin === 'annotation'
      ? [{ field: `${field}.queryNumber`, number: evidence.queryNumber }]
      : [],
  )

  return [...reportedQueries, ...annotatedQueries]
    .filter(({ number }) => number > queryTotal)
    .map(({ field }) => ({
      field,
      code: TiktokRoundRule.QUERY_OUT_OF_SCRIPT,
      variables: [String(queryTotal)],
    }))
}

function checkQueryNumbers(data: TiktokRoundData): FieldIssue[] {
  const numbers = data.queries.map((query) => query.number)

  return numbers.flatMap((number, index) =>
    numbers.indexOf(number) === index
      ? []
      : [
          {
            field: `queries[${index}].number`,
            code: TiktokRoundRule.DUPLICATED_QUERY,
            variables: [String(number)],
          },
        ],
  )
}

function checkDuplicatedIds(data: TiktokRoundData): FieldIssue[] {
  const citableLists = [
    { field: 'summary.conclusions', items: data.summary.conclusions },
    { field: 'content.ads', items: data.content.ads },
    { field: 'content.describedVideos', items: data.content.describedVideos },
    { field: 'competitors.ads', items: data.competitors.ads },
    {
      field: 'creators.fromTool',
      items: data.creators.fromTool.map((creator) => creator.video),
      nestedField: '.video',
    },
    { field: 'opportunities.crossReading', items: data.opportunities.crossReading },
    { field: 'opportunities.gaps', items: data.opportunities.gaps },
  ]

  return citableLists.flatMap(({ field, items, nestedField = '' }) => {
    const ids = items.map((item) => item.id)

    return ids.flatMap((id, index) =>
      ids.indexOf(id) === index
        ? []
        : [
            {
              field: `${field}[${index}]${nestedField}.id`,
              code: TiktokRoundRule.DUPLICATED_ID,
              variables: [id],
            },
          ],
    )
  })
}

function checkInspirationIds(data: TiktokRoundData): FieldIssue[] {
  const inspirationLists = [
    data.content.ads.map(({ id }, index) => ({ id, field: `content.ads[${index}].id` })),
    data.content.describedVideos.map(({ id }, index) => ({
      id,
      field: `content.describedVideos[${index}].id`,
    })),
    data.competitors.ads.map(({ id }, index) => ({
      id,
      field: `competitors.ads[${index}].id`,
    })),
    data.creators.fromTool.map(({ video }, index) => ({
      id: video.id,
      field: `creators.fromTool[${index}].video.id`,
    })),
    listSavedPosts(data).map(({ videoId }, index) => ({
      id: videoId,
      field: `tiktokPages.posts[${index}].videoId`,
    })),
  ]
  const earlierIds = new Set<string>()

  return inspirationLists.flatMap((items) => {
    const ids = items.map((item) => item.id)
    const repeated = items.filter(
      ({ id }, index) => earlierIds.has(id) && ids.indexOf(id) === index,
    )

    ids.forEach((id) => earlierIds.add(id))

    return repeated.map(({ id, field }) => ({
      field,
      code: TiktokRoundRule.DUPLICATED_INSPIRATION_ID,
      variables: [id],
    }))
  })
}

function checkPagesLimit(data: TiktokRoundData): FieldIssue[] {
  const urls = data.web.pages.map((page) => normalizeUrl(page.url))
  const distinctUrls = [...new Set(urls)]

  return distinctUrls.slice(MAX_PAGES).map((url) => ({
    field: `web.pages[${urls.indexOf(url)}]`,
    code: TiktokRoundRule.TOO_MANY_PAGES,
    variables: [String(MAX_PAGES)],
  }))
}

function checkCompetitorPagesLimit(data: TiktokRoundData): FieldIssue[] {
  const competitorPages = data.web.pages.flatMap((page, index) =>
    page.competitor === null
      ? []
      : [
          {
            field: `web.pages[${index}]`,
            group: normalizeCompetitorName(page.competitor),
            label: page.competitor,
            maxItems: MAX_PAGES_PER_COMPETITOR,
            url: normalizeUrl(page.url),
          },
        ],
  )
  const distinctPages = competitorPages.filter(
    (page, index) =>
      competitorPages.findIndex(
        (other) => other.group === page.group && other.url === page.url,
      ) === index,
  )

  return checkGroupLimit({
    items: distinctPages,
    code: TiktokRoundRule.TOO_MANY_COMPETITOR_PAGES,
  })
}

function checkSearchesLimit(data: TiktokRoundData): FieldIssue[] {
  return data.web.searches.slice(MAX_SEARCHES).map((_search, offset) => ({
    field: `web.searches[${MAX_SEARCHES + offset}]`,
    code: TiktokRoundRule.TOO_MANY_SEARCHES,
    variables: [String(MAX_SEARCHES)],
  }))
}

function checkListedPages(data: TiktokRoundData): FieldIssue[] {
  const openedUrls = listOpenedUrls(data)
  const unlistedWarnings = [
    TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH,
    TiktokEvidenceWarning.REUSED,
  ]

  return listWebEvidences(data)
    .filter(
      ({ evidence }) =>
        !openedUrls.has(normalizeUrl(evidence.url)) &&
        !evidence.warnings.some((warning) => unlistedWarnings.includes(warning)),
    )
    .map(({ field, evidence }) => ({
      field: `${field}.url`,
      code: TiktokRoundRule.PAGE_NOT_LISTED,
      variables: [evidence.url],
    }))
}

function checkAdsLimit(data: TiktokRoundData): FieldIssue[] {
  const { maxAdsPerMarket } = getTiktokRoundScript(data)

  return checkGroupLimit({
    items: data.content.ads.map((ad, index) => ({
      field: `content.ads[${index}]`,
      group: ad.market,
      label: ad.market,
      maxItems: maxAdsPerMarket,
    })),
    code: TiktokRoundRule.TOO_MANY_ADS,
  })
}

function checkCompetitorAdsLimit(data: TiktokRoundData): FieldIssue[] {
  return checkGroupLimit({
    items: data.competitors.ads.map((ad, index) => ({
      field: `competitors.ads[${index}]`,
      group: normalizeCompetitorName(ad.advertiser),
      label: ad.advertiser,
      maxItems: MAX_ADS_PER_BRAND,
    })),
    code: TiktokRoundRule.TOO_MANY_COMPETITOR_ADS,
  })
}

function checkCreatorsLimit(data: TiktokRoundData): FieldIssue[] {
  return checkGroupLimit({
    items: data.creators.fromTool.map((creator, index) => ({
      field: `creators.fromTool[${index}]`,
      group: creator.market,
      label: creator.market,
      maxItems: MAX_CREATORS_PER_MARKET[creator.market],
    })),
    code: TiktokRoundRule.TOO_MANY_CREATORS,
  })
}

function checkCrossReadingLimit(data: TiktokRoundData): FieldIssue[] {
  return checkGroupLimit({
    items: data.opportunities.crossReading.map((row, index) => ({
      field: `opportunities.crossReading[${index}]`,
      group: row.market,
      label: row.market,
      maxItems: MAX_CROSS_READING_ROWS_PER_MARKET,
    })),
    code: TiktokRoundRule.TOO_MANY_CROSS_READING_ROWS,
  })
}

function checkGroupLimit(input: {
  items: GroupedItem[]
  code: TiktokRoundRule
}): FieldIssue[] {
  const counts = new Map<string, number>()

  return input.items.flatMap(({ field, group, label, maxItems }) => {
    const count = (counts.get(group) ?? 0) + 1

    counts.set(group, count)

    return count > maxItems
      ? [{ field, code: input.code, variables: [label, String(maxItems)] }]
      : []
  })
}

function checkConfirmedCreators(data: TiktokRoundData): FieldIssue[] {
  return data.creators.real.flatMap(({ confirmed, evidence }, index) =>
    confirmed && evidence?.warnings.includes(TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH)
      ? [
          {
            field: `creators.real[${index}].evidence`,
            code: TiktokRoundRule.CONFIRMED_CREATOR_NOT_OPENED,
          },
        ]
      : [],
  )
}

function checkOpenedStudies(data: TiktokRoundData): FieldIssue[] {
  const openedUrls = listOpenedUrls(data)

  return data.content.studies.flatMap((study, index) =>
    study.reused || openedUrls.has(normalizeUrl(study.url))
      ? []
      : [
          {
            field: `content.studies[${index}].url`,
            code: TiktokRoundRule.STUDY_NOT_OPENED,
            variables: [study.url],
          },
        ],
  )
}

function listOpenedUrls(data: TiktokRoundData): Set<string> {
  return new Set(
    data.web.pages.filter((page) => page.opened).map((page) => normalizeUrl(page.url)),
  )
}

function checkConclusionSupport(conclusion: TiktokConclusion, index: number): FieldIssue[] {
  const sources = new Set(conclusion.evidences.flatMap(listSupportingSources))

  if (sources.size >= MIN_CONCLUSION_SOURCES) {
    return []
  }

  return [
    {
      field: `summary.conclusions[${index}].evidences`,
      code: TiktokRoundRule.CONCLUSION_WITHOUT_SUPPORT,
      variables: [String(sources.size), String(MIN_CONCLUSION_SOURCES)],
    },
  ]
}

function checkUnconfirmedConclusions(data: TiktokRoundData): FieldIssue[] {
  if (data.scriptVersion !== 2 || !data.tiktokPages) {
    return []
  }

  return data.summary.conclusions.flatMap((conclusion, index) => [
    ...checkSourcesOutsideUnconfirmed({ data, conclusion, index }),
    ...checkUnconfirmedCertainty({ data, conclusion, index }),
  ])
}

function checkSourcesOutsideUnconfirmed({
  data,
  conclusion,
  index,
}: ConclusionInRound): FieldIssue[] {
  const supportingEvidences = conclusion.evidences.filter(
    (evidence) => listSupportingSources(evidence).length > 0,
  )
  const sources = new Set(supportingEvidences.flatMap(listSupportingSources))
  const isOnlyUnconfirmed =
    sources.size >= MIN_CONCLUSION_SOURCES &&
    supportingEvidences.every((evidence) => findUnconfirmedAccount(data, evidence) !== null)

  return isOnlyUnconfirmed
    ? [
        {
          field: `summary.conclusions[${index}].evidences`,
          code: TiktokRoundRule.CONCLUSION_ONLY_UNCONFIRMED,
        },
      ]
    : []
}

function checkUnconfirmedCertainty({ data, conclusion, index }: ConclusionInRound): FieldIssue[] {
  const [account] = conclusion.evidences.flatMap(
    (evidence) => findUnconfirmedAccount(data, evidence) ?? [],
  )

  if (!account || conclusion.certainty === TiktokCertainty.LOW) {
    return []
  }

  return [
    {
      field: `summary.conclusions[${index}].certainty`,
      code: TiktokRoundRule.CONCLUSION_CERTAINTY_NOT_LOW,
      variables: [account],
    },
  ]
}

function listSupportingSources(evidence: TiktokEvidence): string[] {
  if (evidence.origin === 'web') {
    return evidence.warnings.includes(TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH)
      ? []
      : [normalizeUrl(evidence.url)]
  }

  return evidence.origin === 'annotation' && !evidence.example
    ? [`query#${evidence.queryNumber}`]
    : []
}

function checkConclusionExamples(conclusion: TiktokConclusion, index: number): FieldIssue[] {
  return conclusion.evidences.flatMap((evidence, evidenceIndex) =>
    isExample(evidence)
      ? [
          {
            field: `summary.conclusions[${index}].evidences[${evidenceIndex}]`,
            code: TiktokRoundRule.CONCLUSION_WITH_EXAMPLE,
          },
        ]
      : [],
  )
}

function isExample(evidence: TiktokEvidence): boolean {
  return evidence.origin === 'example' || (evidence.origin === 'annotation' && evidence.example)
}

function checkReferences(data: TiktokRoundData): FieldIssue[] {
  return listReferences(data)
    .filter((reference) => !reference.knownIds.has(reference.id))
    .map(({ field, id }) => ({
      field,
      code: TiktokRoundRule.UNKNOWN_REFERENCE,
      variables: [id],
    }))
}

function listReferences(data: TiktokRoundData): Reference[] {
  const { formats, creatorsToContact, gaps, tests, crossReading } = data.opportunities
  const conclusionIds = toIdSet(data.summary.conclusions)
  const crossReadingIds = toIdSet(crossReading)
  const originIds = { pain: crossReadingIds, gap: toIdSet(gaps) }
  const inspirationIds = toIdSet([
    ...data.content.ads,
    ...data.competitors.ads,
    ...data.creators.fromTool.map((creator) => creator.video),
    ...data.content.describedVideos,
    ...listSavedPosts(data).map(({ videoId }) => ({ id: videoId })),
  ])
  const suggestions = [
    ...formats.map((suggestion, index) => ({
      field: `opportunities.formats[${index}]`,
      suggestion,
    })),
    ...creatorsToContact.map((suggestion, index) => ({
      field: `opportunities.creatorsToContact[${index}]`,
      suggestion,
    })),
  ]

  return [
    ...suggestions.map(({ field, suggestion }) => ({
      field: `${field}.conclusionId`,
      id: suggestion.conclusionId,
      knownIds: conclusionIds,
    })),
    ...gaps.map((gap, index) => ({
      field: `opportunities.gaps[${index}].crossReadingId`,
      id: gap.crossReadingId,
      knownIds: crossReadingIds,
    })),
    ...tests.flatMap((test, index) => [
      {
        field: `opportunities.tests[${index}].from.id`,
        id: test.from.id,
        knownIds: originIds[test.from.type],
      },
      ...test.inspiredByIds.map((id, inspirationIndex) => ({
        field: `opportunities.tests[${index}].inspiredByIds[${inspirationIndex}]`,
        id,
        knownIds: inspirationIds,
      })),
    ]),
  ]
}

function toIdSet(items: { id: string }[]): Set<string> {
  return new Set(items.map((item) => item.id))
}

function listSavedPosts(data: TiktokRoundData): TiktokPost[] {
  return data.tiktokPages?.posts ?? []
}

function checkInspirations(data: TiktokRoundData): FieldIssue[] {
  const bannedVideos = data.content.describedVideos.filter(
    (video) => video.group === TiktokVideoGroup.BANNED || video.banned !== null,
  )
  const bannedIds = new Set([
    ...bannedVideos.map(({ id }) => id),
    ...bannedVideos.flatMap(({ evidence }) => readTiktokVideoNumber(evidence.url) ?? []),
  ])

  return data.opportunities.tests.flatMap((test, index) =>
    test.inspiredByIds.flatMap((id, inspirationIndex) =>
      bannedIds.has(id)
        ? [
            {
              field: `opportunities.tests[${index}].inspiredByIds[${inspirationIndex}]`,
              code: TiktokRoundRule.BANNED_INSPIRATION,
              variables: [id],
            },
          ]
        : [],
    ),
  )
}

function checkFormatTitles(data: TiktokRoundData): FieldIssue[] {
  const titles = data.opportunities.formats.map((format) => format.title)

  return titles.flatMap((title, index) =>
    titles.indexOf(title) === index
      ? []
      : [
          {
            field: `opportunities.formats[${index}].title`,
            code: TiktokRoundRule.DUPLICATED_FORMAT_TITLE,
            variables: [title],
          },
        ],
  )
}

function checkTestFormats(data: TiktokRoundData): FieldIssue[] {
  const formatTitles = new Set(data.opportunities.formats.map((format) => format.title))

  return data.opportunities.tests.flatMap(({ formatTitle }, index) =>
    formatTitles.has(formatTitle)
      ? []
      : [
          {
            field: `opportunities.tests[${index}].formatTitle`,
            code: TiktokRoundRule.UNKNOWN_FORMAT_TITLE,
            variables: [formatTitle],
          },
        ],
  )
}

function listWebEvidences(data: TiktokRoundData): LocatedWebEvidence[] {
  return listEvidences(data, '').flatMap(({ field, evidence }) =>
    evidence.origin === 'web' ? [{ field, evidence }] : [],
  )
}

function listEvidences(value: unknown, field: string): LocatedEvidence[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => listEvidences(item, `${field}[${index}]`))
  }

  if (typeof value !== 'object' || value === null) {
    return []
  }

  if ('origin' in value && (value.origin === 'web' || value.origin === 'annotation')) {
    return [{ field, evidence: value as LocatedEvidence['evidence'] }]
  }

  return Object.entries(value).flatMap(([key, child]) =>
    listEvidences(child, field ? `${field}.${key}` : key),
  )
}

function normalizeUrl(url: string): string {
  const [address] = url.trim().split('#')

  return address
    .replace(/\/+$/, '')
    .replace(/^[a-z][a-z\d+.-]*:\/\/[^/?]+/i, (origin) => origin.toLowerCase())
}
