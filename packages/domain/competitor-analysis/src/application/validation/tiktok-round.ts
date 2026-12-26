import {
  TiktokRoundRejectedError,
  TiktokRoundRule,
} from '@domain/competitor-analysis/application/errors/tiktok-round-rejected-error'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  TiktokConclusion,
  TiktokEvidence,
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokRoundData,
  TiktokVideoGroup,
  TiktokWebEvidence,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import type { FieldIssue } from '@domain/projects'

const MAX_PAGES = 110
const MAX_PAGES_PER_COMPETITOR = 9
const MAX_SEARCHES = 84
const MAX_ADS_PER_MARKET = 12
const MAX_ADS_PER_BRAND = 3
const MAX_CREATORS_PER_MARKET: Record<TiktokMarket, number> = {
  [TiktokMarket.BRAZIL]: 8,
  [TiktokMarket.ABROAD]: 4,
}
const MIN_CONCLUSION_SOURCES = 2

type LocatedWebEvidence = { field: string; evidence: TiktokWebEvidence }

type GroupedItem = { field: string; group: string; label: string }

type Reference = { field: string; id: string; knownIds: Set<string> }

export function validateTiktokRound(data: TiktokRoundData): void {
  const issues = [
    ...checkQueryNumbers(data),
    ...checkPagesLimit(data),
    ...checkCompetitorPagesLimit(data),
    ...checkSearchesLimit(data),
    ...checkListedPages(data),
    ...checkAdsLimit(data),
    ...checkCompetitorAdsLimit(data),
    ...checkCreatorsLimit(data),
    ...checkOpenedStudies(data),
    ...data.summary.conclusions.flatMap(checkConclusionSupport),
    ...data.summary.conclusions.flatMap(checkConclusionExamples),
    ...checkReferences(data),
    ...checkInspirations(data),
  ]

  if (issues.length > 0) {
    throw new TiktokRoundRejectedError(issues)
  }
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
    getMaxItems: () => MAX_PAGES_PER_COMPETITOR,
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
  const listedUrls = new Set(data.web.pages.map((page) => normalizeUrl(page.url)))
  const unlistedWarnings = [
    TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH,
    TiktokEvidenceWarning.REUSED,
  ]

  return listWebEvidences(data, '')
    .filter(
      ({ evidence }) =>
        !listedUrls.has(normalizeUrl(evidence.url)) &&
        !evidence.warnings.some((warning) => unlistedWarnings.includes(warning)),
    )
    .map(({ field, evidence }) => ({
      field: `${field}.url`,
      code: TiktokRoundRule.PAGE_NOT_LISTED,
      variables: [evidence.url],
    }))
}

function checkAdsLimit(data: TiktokRoundData): FieldIssue[] {
  return checkGroupLimit({
    items: data.content.ads.map((ad, index) => ({
      field: `content.ads[${index}]`,
      group: ad.market,
      label: ad.market,
    })),
    code: TiktokRoundRule.TOO_MANY_ADS,
    getMaxItems: () => MAX_ADS_PER_MARKET,
  })
}

function checkCompetitorAdsLimit(data: TiktokRoundData): FieldIssue[] {
  return checkGroupLimit({
    items: data.competitors.ads.map((ad, index) => ({
      field: `competitors.ads[${index}]`,
      group: normalizeCompetitorName(ad.advertiser),
      label: ad.advertiser,
    })),
    code: TiktokRoundRule.TOO_MANY_COMPETITOR_ADS,
    getMaxItems: () => MAX_ADS_PER_BRAND,
  })
}

function checkCreatorsLimit(data: TiktokRoundData): FieldIssue[] {
  return checkGroupLimit({
    items: data.creators.fromTool.map((creator, index) => ({
      field: `creators.fromTool[${index}]`,
      group: creator.market,
      label: creator.market,
    })),
    code: TiktokRoundRule.TOO_MANY_CREATORS,
    getMaxItems: (market) => MAX_CREATORS_PER_MARKET[market as TiktokMarket],
  })
}

function checkGroupLimit(input: {
  items: GroupedItem[]
  code: TiktokRoundRule
  getMaxItems: (group: string) => number
}): FieldIssue[] {
  const counts = new Map<string, number>()

  return input.items.flatMap(({ field, group, label }) => {
    const count = (counts.get(group) ?? 0) + 1
    const maxItems = input.getMaxItems(group)

    counts.set(group, count)

    return count > maxItems
      ? [{ field, code: input.code, variables: [label, String(maxItems)] }]
      : []
  })
}

function checkOpenedStudies(data: TiktokRoundData): FieldIssue[] {
  const openedUrls = new Set(
    data.web.pages.filter((page) => page.opened).map((page) => normalizeUrl(page.url)),
  )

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

function listSupportingSources(evidence: TiktokEvidence): string[] {
  if (isExample(evidence)) {
    return []
  }

  if (evidence.origin === 'annotation') {
    return [`${evidence.tool}#${evidence.queryNumber}`]
  }

  if (evidence.origin === 'web') {
    return evidence.warnings.includes(TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH)
      ? []
      : [normalizeUrl(evidence.url)]
  }

  return []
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

function checkInspirations(data: TiktokRoundData): FieldIssue[] {
  const bannedIds = toIdSet(
    data.content.describedVideos.filter(
      (video) => video.group === TiktokVideoGroup.BANNED || video.banned !== null,
    ),
  )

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

function listWebEvidences(value: unknown, field: string): LocatedWebEvidence[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => listWebEvidences(item, `${field}[${index}]`))
  }

  if (typeof value !== 'object' || value === null) {
    return []
  }

  if ('origin' in value && value.origin === 'web') {
    return [{ field, evidence: value as TiktokWebEvidence }]
  }

  return Object.entries(value).flatMap(([key, child]) =>
    listWebEvidences(child, field ? `${field}.${key}` : key),
  )
}

function normalizeUrl(url: string): string {
  const [address] = url.trim().split('#')

  return address.replace(/\/+$/, '')
}
