import type { InstagramDescribedCreator } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-creators/describe-creator'
import { calculateMedian } from '@domain/competitor-analysis/application/utils/calculate-median'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

const MINIMUM_MEASURED_CREATORS = 5
const MINIMUM_RESULTS = 5
const NORMAL = 1

type InstagramCreatorComparison = {
  medianViews: number | null
  aboveNormal: number | null
  belowNormal: number | null
  withoutResult: number | null
}

export type InstagramCreatorLanguageSummary = InstagramCreatorComparison & {
  language: InstagramLanguage
  total: number
  measured: number
  withResult: number
  medianTimesNormal: number | null
  connectionsMeasured: number
  withConnection: number | null
}

export function summarizeInstagramCreators(
  creators: InstagramDescribedCreator[],
): InstagramCreatorLanguageSummary[] {
  const inLibrary = creators.filter(({ isInLibrary }) => isInLibrary)

  return Object.values(InstagramLanguage).map((language) =>
    summarizeLanguage(
      language,
      inLibrary.filter(({ creator }) => creator.language === language),
    ),
  )
}

function summarizeLanguage(
  language: InstagramLanguage,
  creators: InstagramDescribedCreator[],
): InstagramCreatorLanguageSummary {
  const medians = creators.flatMap(({ habitualViews }) =>
    habitualViews ? [habitualViews.median] : [],
  )
  const results = creators.flatMap((creator) => readResult(creator))
  const connections = creators.flatMap(({ creator }) =>
    creator.connections ? [creator.connections] : [],
  )

  return {
    language,
    total: creators.length,
    measured: medians.length,
    ...compareCreators({ total: creators.length, medians, results }),
    withResult: results.length,
    medianTimesNormal: results.length < MINIMUM_RESULTS ? null : calculateMedian(results),
    connectionsMeasured: connections.length,
    withConnection:
      connections.length === 0 ? null : connections.filter((found) => found.length > 0).length,
  }
}

function compareCreators(input: {
  total: number
  medians: number[]
  results: number[]
}): InstagramCreatorComparison {
  if (input.medians.length < MINIMUM_MEASURED_CREATORS) {
    return { medianViews: null, aboveNormal: null, belowNormal: null, withoutResult: null }
  }

  return {
    medianViews: calculateMedian(input.medians),
    aboveNormal: input.results.filter((result) => result > NORMAL).length,
    belowNormal: input.results.filter((result) => result < NORMAL).length,
    withoutResult: input.total - input.results.length,
  }
}

function readResult({ videos }: InstagramDescribedCreator): number[] {
  const measured = videos.flatMap(({ timesNormal }) => (timesNormal === null ? [] : [timesNormal]))

  return measured.length === 0 ? [] : [calculateMedian(measured)]
}
